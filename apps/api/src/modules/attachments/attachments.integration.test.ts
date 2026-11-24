import {
  ATTACHMENT_MAX_BYTES,
  attachmentStorageKey,
  type AttachmentDownloadResponse,
  type AttachmentPresignResponse,
  type SyncUploadResponse,
} from '@recto/contracts';
import request from 'supertest';
import { v7 as uuidv7 } from 'uuid';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../../shared/db/database.js';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';
import { TrashService } from '../trash/trash.service.js';

const now = '2026-11-24T12:00:00.000Z';
const stamps = { created_at: now, updated_at: now };

describe('attachments (Postgres)', () => {
  let harness: IntegrationApp;
  let ana = { token: '', id: '' };
  let bia = { token: '', id: '' };
  const note = uuidv7();

  async function signUp(name: string, email: string) {
    const response = await request(harness.server).post('/v1/auth/sign-up').send({
      name,
      email,
      password: 'correct horse battery',
      timezone: 'America/Sao_Paulo',
      locale: 'pt-BR',
    });
    const body = response.body as { accessToken: string; user: { id: string } };
    return { token: body.accessToken, id: body.user.id };
  }

  async function upload(token: string, operations: unknown[]) {
    const response = await request(harness.server)
      .post('/v1/sync/upload')
      .set('authorization', `Bearer ${token}`)
      .send({ operations });
    expect(response.status).toBe(200);
    return (response.body as SyncUploadResponse).results.map((result) => result.code ?? 'applied');
  }

  function presign(token: string, body: Record<string, unknown>) {
    return request(harness.server)
      .post('/v1/attachments/presign')
      .set('authorization', `Bearer ${token}`)
      .send(body);
  }

  const putAttachment = (id: string, data: Record<string, unknown> = {}) => ({
    op: 'PUT',
    table: 'attachments',
    id,
    data: { note_id: note, mime_type: 'image/jpeg', size_bytes: 120_000, ...stamps, ...data },
  });

  beforeAll(async () => {
    harness = await createIntegrationApp();
    ana = await signUp('Ana', 'ana@example.com');
    bia = await signUp('Bia', 'bia@example.com');
    await upload(ana.token, [
      { op: 'PUT', table: 'notes', id: note, data: { last_touched_at: now, ...stamps } },
    ]);
  }, 180_000);

  afterAll(async () => {
    await harness.close();
  });

  it('presigns an upload to the attachment own key', async () => {
    const id = uuidv7();
    const response = await presign(ana.token, {
      attachment_id: id,
      mime_type: 'image/jpeg',
      size_bytes: 120_000,
    });
    expect(response.status).toBe(200);
    const body = response.body as AttachmentPresignResponse;
    expect(body.storage_key).toBe(attachmentStorageKey(ana.id, id));
    expect(body.method).toBe('PUT');
    expect(body.headers).toEqual({ 'Content-Type': 'image/jpeg' });
  });

  it('refuses files over 10 MB and types that are not images (rules 2 and 3)', async () => {
    const tooLarge = await presign(ana.token, {
      attachment_id: uuidv7(),
      mime_type: 'image/png',
      size_bytes: ATTACHMENT_MAX_BYTES + 1,
    });
    expect(tooLarge.status).toBe(413);
    expect((tooLarge.body as { code: string }).code).toBe('ATTACHMENT_TOO_LARGE');

    const notAnImage = await presign(ana.token, {
      attachment_id: uuidv7(),
      mime_type: 'application/pdf',
      size_bytes: 1000,
    });
    expect(notAnImage.status).toBe(415);
    expect((notAnImage.body as { code: string }).code).toBe('UNSUPPORTED_MEDIA_TYPE');
  });

  it("will not presign someone else's attachment", async () => {
    const id = uuidv7();
    expect(await upload(ana.token, [putAttachment(id)])).toEqual(['applied']);
    const response = await presign(bia.token, {
      attachment_id: id,
      mime_type: 'image/jpeg',
      size_bytes: 1000,
    });
    expect(response.status).toBe(404);
    expect((response.body as { code: string }).code).toBe('ATTACHMENT_NOT_FOUND');
  });

  it('syncs a row on an own note and accepts only its own storage key', async () => {
    const id = uuidv7();
    expect(await upload(ana.token, [putAttachment(id)])).toEqual(['applied']);
    const patch = (storageKey: string) => ({
      op: 'PATCH',
      table: 'attachments',
      id,
      data: { storage_key: storageKey, status: 'uploaded', updated_at: now },
    });
    expect(await upload(ana.token, [patch(attachmentStorageKey(bia.id, id))])).toEqual([
      'FORBIDDEN',
    ]);
    expect(await upload(ana.token, [patch(attachmentStorageKey(ana.id, id))])).toEqual(['applied']);
    // Bia cannot hang an attachment on Ana's note.
    expect(await upload(bia.token, [putAttachment(uuidv7())])).toEqual(['NOTE_NOT_FOUND']);
  });

  it('gives a download URL only for an uploaded attachment of the caller (rule 8)', async () => {
    const id = uuidv7();
    const download = (token: string) =>
      request(harness.server)
        .get(`/v1/attachments/${id}/download`)
        .set('authorization', `Bearer ${token}`);
    expect(await upload(ana.token, [putAttachment(id)])).toEqual(['applied']);
    expect((await download(ana.token)).status).toBe(404);

    const key = attachmentStorageKey(ana.id, id);
    expect(
      await upload(ana.token, [
        {
          op: 'PATCH',
          table: 'attachments',
          id,
          data: { storage_key: key, status: 'uploaded', updated_at: now },
        },
      ]),
    ).toEqual(['applied']);
    const response = await download(ana.token);
    expect(response.status).toBe(200);
    expect((response.body as AttachmentDownloadResponse).url).toContain(key);
    expect((await download(bia.token)).status).toBe(404);
  });

  it('removes the file when the Trash purge removes the attachment', async () => {
    const id = uuidv7();
    const key = attachmentStorageKey(ana.id, id);
    expect(
      await upload(ana.token, [
        putAttachment(id, { storage_key: key, status: 'uploaded', deleted_at: now }),
      ]),
    ).toEqual(['applied']);
    // 31 days later the attachment leaves Trash for good (Trash keeps rows 30 days).
    await harness.app.get(TrashService).purge(new Date('2026-12-26T12:00:00.000Z'));
    expect(harness.storage.deletedKeys).toContain(key);
    const { rows } = await harness.app
      .get(Database)
      .pool.query('select id from attachments where id = $1', [id]);
    expect(rows).toEqual([]);
  });
});
