import type { SyncUploadResponse } from '@echodump/contracts';
import request from 'supertest';
import { v7 as uuidv7 } from 'uuid';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../../shared/db/database.js';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

const now = '2026-10-14T12:00:00.000Z';
const later = '2026-10-14T12:05:00.000Z';

function noteData(content: string) {
  return { content, created_at: now, updated_at: now, last_touched_at: now };
}

describe('sync upload (Postgres)', () => {
  let harness: IntegrationApp;
  const users: Record<'ana' | 'bruno', { token: string; id: string }> = {
    ana: { token: '', id: '' },
    bruno: { token: '', id: '' },
  };

  async function signUp(name: 'ana' | 'bruno') {
    const response = await request(harness.server)
      .post('/v1/auth/sign-up')
      .send({
        name,
        email: `${name}@example.com`,
        password: 'correct horse battery',
        timezone: 'America/Sao_Paulo',
        locale: 'pt-BR',
      });
    const body = response.body as { accessToken: string; user: { id: string } };
    users[name] = { token: body.accessToken, id: body.user.id };
  }

  async function upload(as: 'ana' | 'bruno', operations: unknown[]) {
    const response = await request(harness.server)
      .post('/v1/sync/upload')
      .set('authorization', `Bearer ${users[as].token}`)
      .send({ operations });
    expect(response.status).toBe(200);
    return (response.body as SyncUploadResponse).results;
  }

  async function query<Row>(sql: string, params: unknown[] = []) {
    const { rows } = await harness.app.get(Database).pool.query(sql, params);
    return rows as Row[];
  }

  async function findInbox(userId: string) {
    const [inbox] = await query<{ id: string }>(
      "select id from collections where user_id = $1 and system_key = 'inbox'",
      [userId],
    );
    return inbox?.id ?? '';
  }

  beforeAll(async () => {
    harness = await createIntegrationApp();
    await signUp('ana');
    await signUp('bruno');
  }, 180_000);

  afterAll(async () => {
    await harness.close();
  });

  const anaNote = uuidv7();

  it('creates a note owned by the caller', async () => {
    const results = await upload('ana', [
      { op: 'PUT', table: 'notes', id: anaNote, data: noteData('buy milk') },
    ]);
    expect(results).toEqual([{ id: anaNote, table: 'notes', status: 'applied' }]);
    const [row] = await query<{ user_id: string; content: string; priority: string }>(
      'select user_id, content, priority from notes where id = $1',
      [anaNote],
    );
    expect(row).toEqual({ user_id: users.ana.id, content: 'buy milk', priority: 'normal' });
  });

  it('is idempotent when the same change is uploaded twice', async () => {
    const results = await upload('ana', [
      { op: 'PUT', table: 'notes', id: anaNote, data: noteData('buy milk') },
    ]);
    expect(results[0]?.status).toBe('applied');
    const [count] = await query<{ count: string }>('select count(*) from notes');
    expect(count?.count).toBe('1');
  });

  it('patches only the columns sent', async () => {
    await upload('ana', [
      { op: 'PATCH', table: 'notes', id: anaNote, data: { priority: 'high', updated_at: later } },
    ]);
    const [row] = await query<{ content: string; priority: string }>(
      'select content, priority from notes where id = $1',
      [anaNote],
    );
    expect(row).toEqual({ content: 'buy milk', priority: 'high' });
  });

  it("rejects someone else's row with FORBIDDEN and does not apply it", async () => {
    const results = await upload('bruno', [
      { op: 'PUT', table: 'notes', id: anaNote, data: noteData('hacked') },
      { op: 'PATCH', table: 'notes', id: anaNote, data: { content: 'hacked' } },
      { op: 'DELETE', table: 'notes', id: anaNote },
    ]);
    expect(results.map((result) => result.code)).toEqual(['FORBIDDEN', 'FORBIDDEN', 'FORBIDDEN']);
    const [row] = await query<{ content: string; deleted_at: Date | null; user_id: string }>(
      'select content, deleted_at, user_id from notes where id = $1',
      [anaNote],
    );
    expect(row).toEqual({ content: 'buy milk', deleted_at: null, user_id: users.ana.id });
  });

  it('rejects an invalid row and keeps applying the rest of the batch', async () => {
    const invalid = uuidv7();
    const valid = uuidv7();
    const results = await upload('ana', [
      { op: 'PUT', table: 'notes', id: invalid, data: { ...noteData('x'), priority: 'urgent' } },
      { op: 'PUT', table: 'notes', id: valid, data: noteData('still saved') },
    ]);
    expect(results.map((result) => [result.status, result.code])).toEqual([
      ['rejected', 'VALIDATION_FAILED'],
      ['applied', undefined],
    ]);
    const rows = await query<{ id: string }>('select id from notes where id = any($1)', [
      [invalid, valid],
    ]);
    expect(rows.map((row) => row.id)).toEqual([valid]);
  });

  it('rejects an unknown table with SYNC_INVALID_OPERATION', async () => {
    const results = await upload('ana', [{ op: 'PUT', table: 'users', id: uuidv7(), data: {} }]);
    expect(results[0]?.code).toBe('SYNC_INVALID_OPERATION');
  });

  it('rejects a PATCH on a note that does not exist with NOTE_NOT_FOUND', async () => {
    const results = await upload('ana', [
      { op: 'PATCH', table: 'notes', id: uuidv7(), data: { content: 'x' } },
    ]);
    expect(results[0]?.code).toBe('NOTE_NOT_FOUND');
  });

  it('links a note to one of the caller’s collections', async () => {
    const membership = uuidv7();
    const results = await upload('ana', [
      {
        op: 'PUT',
        table: 'note_collections',
        id: membership,
        data: {
          note_id: anaNote,
          collection_id: await findInbox(users.ana.id),
          created_at: now,
          updated_at: now,
        },
      },
    ]);
    expect(results[0]?.status).toBe('applied');
  });

  it("refuses to link a note to someone else's collection", async () => {
    const results = await upload('ana', [
      {
        op: 'PUT',
        table: 'note_collections',
        id: uuidv7(),
        data: {
          note_id: anaNote,
          collection_id: await findInbox(users.bruno.id),
          created_at: now,
          updated_at: now,
        },
      },
    ]);
    expect(results[0]?.code).toBe('COLLECTION_NOT_FOUND');
  });

  it('never lets a device set system_key on a collection', async () => {
    const collection = uuidv7();
    await upload('ana', [
      {
        op: 'PUT',
        table: 'collections',
        id: collection,
        data: { name: 'Recipes', system_key: 'inbox', created_at: now, updated_at: now },
      },
    ]);
    const [row] = await query<{ name: string; system_key: string | null }>(
      'select name, system_key from collections where id = $1',
      [collection],
    );
    expect(row).toEqual({ name: 'Recipes', system_key: null });
  });

  it('turns DELETE into a soft delete (Trash)', async () => {
    await upload('ana', [{ op: 'DELETE', table: 'notes', id: anaNote }]);
    const [row] = await query<{ deleted_at: Date | null }>(
      'select deleted_at from notes where id = $1',
      [anaNote],
    );
    expect(row?.deleted_at).toBeInstanceOf(Date);
  });
});
