import type { SyncUploadResponse } from '@echodump/contracts';
import request from 'supertest';
import { v7 as uuidv7 } from 'uuid';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../../shared/db/database.js';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

const now = '2026-10-15T12:00:00.000Z';
const stamps = { created_at: now, updated_at: now };

describe('organization rules on upload (Postgres)', () => {
  let harness: IntegrationApp;
  let token = '';
  let inboxId = '';

  async function upload(operations: unknown[]) {
    const response = await request(harness.server)
      .post('/v1/sync/upload')
      .set('authorization', `Bearer ${token}`)
      .send({ operations });
    expect(response.status).toBe(200);
    return (response.body as SyncUploadResponse).results.map((result) => result.code ?? 'applied');
  }

  async function query<Row>(sql: string, params: unknown[] = []) {
    const { rows } = await harness.app.get(Database).pool.query(sql, params);
    return rows as Row[];
  }

  const collection = (id: string, parentId: string | null, name = 'c') => ({
    op: 'PUT',
    table: 'collections',
    id,
    data: { name, parent_id: parentId, ...stamps },
  });

  beforeAll(async () => {
    harness = await createIntegrationApp();
    const signUp = await request(harness.server).post('/v1/auth/sign-up').send({
      name: 'Ana',
      email: 'ana@example.com',
      password: 'correct horse battery',
      timezone: 'America/Sao_Paulo',
      locale: 'pt-BR',
    });
    token = (signUp.body as { accessToken: string }).accessToken;
    const [inbox] = await query<{ id: string }>(
      "select id from collections where system_key = 'inbox'",
    );
    inboxId = inbox?.id ?? '';
  }, 180_000);

  afterAll(async () => {
    await harness.close();
  });

  const [home, shopping, grocery, extra] = [uuidv7(), uuidv7(), uuidv7(), uuidv7()];

  it('accepts three levels of collections', async () => {
    expect(
      await upload([
        collection(home, null),
        collection(shopping, home),
        collection(grocery, shopping),
      ]),
    ).toEqual(['applied', 'applied', 'applied']);
  });

  it('rejects a fourth level with COLLECTION_DEPTH_EXCEEDED (Phase 3 acceptance)', async () => {
    expect(await upload([collection(extra, grocery)])).toEqual(['COLLECTION_DEPTH_EXCEEDED']);
  });

  it('rejects moving a collection into its own descendant with COLLECTION_CYCLE (Phase 3 acceptance)', async () => {
    expect(
      await upload([{ op: 'PATCH', table: 'collections', id: home, data: { parent_id: grocery } }]),
    ).toEqual(['COLLECTION_CYCLE']);
    const [row] = await query<{ parent_id: string | null }>(
      'select parent_id from collections where id = $1',
      [home],
    );
    expect(row?.parent_id).toBeNull();
  });

  it('rejects deleting the Inbox with SYSTEM_COLLECTION_PROTECTED (Phase 3 acceptance)', async () => {
    expect(
      await upload([
        { op: 'DELETE', table: 'collections', id: inboxId },
        { op: 'PATCH', table: 'collections', id: inboxId, data: { deleted_at: now } },
      ]),
    ).toEqual(['SYSTEM_COLLECTION_PROTECTED', 'SYSTEM_COLLECTION_PROTECTED']);
  });

  it('still lets the user rename the Inbox (rule 15)', async () => {
    expect(
      await upload([{ op: 'PATCH', table: 'collections', id: inboxId, data: { name: 'Caixa' } }]),
    ).toEqual(['applied']);
  });

  it('rejects a note linking to itself with NOTE_LINK_TO_SELF', async () => {
    const note = uuidv7();
    const results = await upload([
      {
        op: 'PUT',
        table: 'notes',
        id: note,
        data: { content: 'x', last_touched_at: now, ...stamps },
      },
      {
        op: 'PUT',
        table: 'note_links',
        id: uuidv7(),
        data: { from_note_id: note, to_note_id: note, ...stamps },
      },
    ]);
    expect(results).toEqual(['applied', 'NOTE_LINK_TO_SELF']);
  });

  it('rejects a second tag with the same name, ignoring case and accents', async () => {
    const results = await upload([
      { op: 'PUT', table: 'tags', id: uuidv7(), data: { name: 'Família', ...stamps } },
      { op: 'PUT', table: 'tags', id: uuidv7(), data: { name: 'familia', ...stamps } },
    ]);
    expect(results).toEqual(['applied', 'TAG_NAME_TAKEN']);
  });

  it('rejects a second row for the same pair without retry, and keeps the first one editable', async () => {
    const [from, to, tag] = [uuidv7(), uuidv7(), uuidv7()];
    const note = (id: string) => ({
      op: 'PUT',
      table: 'notes',
      id,
      data: { content: id, last_touched_at: now, ...stamps },
    });
    const pair = (table: string, id: string, data: Record<string, string>) => ({
      op: 'PUT',
      table,
      id,
      data: { ...data, ...stamps },
    });
    const firstMembership = uuidv7();
    const results = await upload([
      note(from),
      note(to),
      { op: 'PUT', table: 'tags', id: tag, data: { name: 'Pair', ...stamps } },
      pair('note_collections', firstMembership, { note_id: from, collection_id: home }),
      pair('note_collections', uuidv7(), { note_id: from, collection_id: home }),
      pair('note_links', uuidv7(), { from_note_id: from, to_note_id: to }),
      pair('note_links', uuidv7(), { from_note_id: from, to_note_id: to }),
      pair('collection_tags', uuidv7(), { collection_id: home, tag_id: tag }),
      pair('collection_tags', uuidv7(), { collection_id: home, tag_id: tag }),
      pair('note_collections', firstMembership, { note_id: from, collection_id: home }),
    ]);
    expect(results).toEqual([
      'applied',
      'applied',
      'applied',
      'applied',
      'SYNC_INVALID_OPERATION',
      'applied',
      'SYNC_INVALID_OPERATION',
      'applied',
      'SYNC_INVALID_OPERATION',
      'applied',
    ]);
  });

  it('keeps the app default field suggestions read-only', async () => {
    const results = await upload([
      {
        op: 'PATCH',
        table: 'field_suggestions',
        id: '00000000-0000-7000-8000-000000000001',
        data: { active: 0 },
      },
    ]);
    expect(results).toEqual(['FORBIDDEN']);
  });

  it('ignores a user_id sent by the device: the row always belongs to the caller', async () => {
    const id = uuidv7();
    const results = await upload([
      {
        op: 'PUT',
        table: 'field_suggestions',
        id,
        data: {
          user_id: '00000000-0000-7000-8000-0000000000ff',
          model: 'person',
          key: 'pets',
          label_key: 'fieldSuggestions.pets',
          type: 'list',
          active: 0,
          ...stamps,
        },
      },
    ]);
    expect(results).toEqual(['applied']);
    const [row] = await query<{ user_id: string; email: string }>(
      'select f.user_id, u.email from field_suggestions f join users u on u.id = f.user_id where f.id = $1',
      [id],
    );
    expect(row?.email).toBe('ana@example.com');
  });

  it('finds "aniversário" on the server by "aniversario" and by a typo', async () => {
    await upload([
      {
        op: 'PUT',
        table: 'notes',
        id: uuidv7(),
        data: { content: 'Aniversário da Ana no sábado', last_touched_at: now, ...stamps },
      },
    ]);
    const byWords = await query(
      "select id from notes where search @@ plainto_tsquery('simple', immutable_unaccent('aniversario'))",
    );
    expect(byWords).toHaveLength(1);
    const byTypo = await query(
      "select id from notes where word_similarity(immutable_unaccent('aniversrio'), immutable_unaccent(lower(coalesce(title, '') || ' ' || content))) > 0.5",
    );
    expect(byTypo).toHaveLength(1);
  });
});
