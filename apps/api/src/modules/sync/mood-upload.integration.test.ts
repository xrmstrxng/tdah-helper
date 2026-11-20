import type { SyncUploadResponse } from '@recto/contracts';
import request from 'supertest';
import { v7 as uuidv7 } from 'uuid';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../../shared/db/database.js';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

const now = '2026-11-20T12:00:00.000Z';
const stamps = { created_at: now, updated_at: now };

describe('mood uploads (Postgres)', () => {
  let harness: IntegrationApp;
  let token = '';
  const entry = uuidv7();

  async function upload(operations: unknown[]) {
    const response = await request(harness.server)
      .post('/v1/sync/upload')
      .set('authorization', `Bearer ${token}`)
      .send({ operations });
    expect(response.status).toBe(200);
    return (response.body as SyncUploadResponse).results.map((result) => result.code ?? 'applied');
  }

  const put = (id: string, data: Record<string, unknown>) => ({
    op: 'PUT',
    table: 'mood_entries',
    id,
    data: { ...data, ...stamps },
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
  }, 180_000);

  afterAll(async () => {
    await harness.close();
  });

  it('stores the mood of a day and lets the same row change it (mood rule 2)', async () => {
    expect(await upload([put(entry, { local_date: '2026-11-20', value: 'good' })])).toEqual([
      'applied',
    ]);
    expect(
      await upload([
        { op: 'PATCH', table: 'mood_entries', id: entry, data: { value: 'low', updated_at: now } },
      ]),
    ).toEqual(['applied']);
    const { rows } = await harness.app
      .get(Database)
      .pool.query<{ value: string }>('select value from mood_entries');
    expect(rows).toEqual([{ value: 'low' }]);
  });

  it('rejects a second row for the same day without retry', async () => {
    expect(await upload([put(uuidv7(), { local_date: '2026-11-20', value: 'great' })])).toEqual([
      'SYNC_INVALID_OPERATION',
    ]);
  });

  it('rejects a mood outside the five faces', async () => {
    expect(await upload([put(uuidv7(), { local_date: '2026-11-21', value: 'ecstatic' })])).toEqual([
      'VALIDATION_FAILED',
    ]);
  });
});
