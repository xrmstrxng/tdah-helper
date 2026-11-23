import type { SyncUploadResponse } from '@recto/contracts';
import request from 'supertest';
import { v7 as uuidv7 } from 'uuid';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../../shared/db/database.js';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

const now = '2026-11-23T12:00:00.000Z';
const stamps = { created_at: now, updated_at: now };

describe('preferences uploads (Postgres)', () => {
  let harness: IntegrationApp;
  let token = '';
  const preferences = uuidv7();

  async function upload(operations: unknown[]) {
    const response = await request(harness.server)
      .post('/v1/sync/upload')
      .set('authorization', `Bearer ${token}`)
      .send({ operations });
    expect(response.status).toBe(200);
    return (response.body as SyncUploadResponse).results.map((result) => result.code ?? 'applied');
  }

  const put = (table: string, id: string, data: Record<string, unknown>) => ({
    op: 'PUT',
    table,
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

  it('stores the preferences row and changes it in place (preferences rule 1)', async () => {
    expect(
      await upload([put('user_preferences', preferences, { appearance: 'dark', home_summary: 1 })]),
    ).toEqual(['applied']);
    expect(
      await upload([
        {
          op: 'PATCH',
          table: 'user_preferences',
          id: preferences,
          data: { quiet_start: '22:00', quiet_end: '07:00', updated_at: now },
        },
      ]),
    ).toEqual(['applied']);
    const { rows } = await harness.app
      .get(Database)
      .pool.query<{ appearance: string; home_summary: boolean; quiet_start: string }>(
        'select appearance, home_summary, quiet_start from user_preferences',
      );
    expect(rows).toEqual([{ appearance: 'dark', home_summary: true, quiet_start: '22:00' }]);
  });

  it('rejects a second preferences row for the same user without retry', async () => {
    expect(await upload([put('user_preferences', uuidv7(), { appearance: 'light' })])).toEqual([
      'SYNC_INVALID_OPERATION',
    ]);
  });

  it('keeps one settings row per notification type (preferences rule 2)', async () => {
    expect(
      await upload([
        put('notification_settings', uuidv7(), { type: 'bill', default_offsets: '[1440, 60]' }),
        put('notification_settings', uuidv7(), { type: 'bill', default_offsets: '[30]' }),
      ]),
    ).toEqual(['applied', 'SYNC_INVALID_OPERATION']);
    const { rows } = await harness.app
      .get(Database)
      .pool.query<{ default_offsets: number[] }>(
        'select default_offsets from notification_settings',
      );
    expect(rows).toEqual([{ default_offsets: [1440, 60] }]);
  });

  it('rejects values the app does not offer', async () => {
    expect(
      await upload([
        put('notification_settings', uuidv7(), { type: 'birthday', default_offsets: '[-1]' }),
        put('user_preferences', uuidv7(), { auto_archive_days: 1 }),
      ]),
    ).toEqual(['VALIDATION_FAILED', 'VALIDATION_FAILED']);
  });
});
