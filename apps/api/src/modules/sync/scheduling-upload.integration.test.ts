import type { SyncUploadResponse } from '@echodump/contracts';
import request from 'supertest';
import { v7 as uuidv7 } from 'uuid';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../../shared/db/database.js';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';

const now = '2026-10-16T12:00:00.000Z';
const stamps = { created_at: now, updated_at: now };

describe('scheduling uploads (Postgres)', () => {
  let harness: IntegrationApp;
  let token = '';
  const [note, event] = [uuidv7(), uuidv7()];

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

  it('stores an event on a note, a reminder and a done occurrence', async () => {
    expect(
      await upload([
        put('notes', note, { content: 'Pagar luz', last_touched_at: now }),
        put('events', event, {
          note_id: note,
          starts_at: '2026-10-31T12:00:00.000Z',
          all_day: 1,
          rrule: 'FREQ=MONTHLY;BYMONTHDAY=31',
        }),
        put('reminders', uuidv7(), { event_id: event, offset_minutes: 1440 }),
        put('event_occurrences', uuidv7(), {
          event_id: event,
          occurs_on: '2026-10-31',
          done_at: now,
        }),
      ]),
    ).toEqual(['applied', 'applied', 'applied', 'applied']);
    const { rows } = await harness.app
      .get(Database)
      .pool.query<{ count: string }>('select count(*) from event_occurrences');
    expect(rows[0]?.count).toBe('1');
  });

  it('rejects a second row for the same occurrence without retry', async () => {
    expect(
      await upload([
        put('event_occurrences', uuidv7(), {
          event_id: event,
          occurs_on: '2026-10-31',
          skipped: 1,
        }),
      ]),
    ).toEqual(['SYNC_INVALID_OPERATION']);
  });

  it("rejects a reminder or occurrence for an event that is not the caller's", async () => {
    const missing = uuidv7();
    expect(
      await upload([
        put('reminders', uuidv7(), { event_id: missing, offset_minutes: 10 }),
        put('event_occurrences', uuidv7(), { event_id: missing, occurs_on: '2026-11-30' }),
      ]),
    ).toEqual(['SYNC_INVALID_OPERATION', 'SYNC_INVALID_OPERATION']);
  });

  it('rejects a repetition the app does not offer with INVALID_RECURRENCE_RULE', async () => {
    expect(
      await upload([
        put('events', uuidv7(), { note_id: note, starts_at: now, rrule: 'FREQ=HOURLY' }),
      ]),
    ).toEqual(['INVALID_RECURRENCE_RULE']);
  });

  it('rejects marking a day the series does not produce with OCCURRENCE_NOT_IN_SERIES', async () => {
    expect(
      await upload([
        put('event_occurrences', uuidv7(), {
          event_id: event,
          occurs_on: '2026-11-15',
          done_at: now,
        }),
      ]),
    ).toEqual(['OCCURRENCE_NOT_IN_SERIES']);
  });

  it('accepts November 30 for a series on the 31st (rule 7)', async () => {
    expect(
      await upload([
        put('event_occurrences', uuidv7(), {
          event_id: event,
          occurs_on: '2026-11-30',
          skipped: 1,
        }),
      ]),
    ).toEqual(['applied']);
  });

  it('rejects an event on a missing note with NOTE_NOT_FOUND', async () => {
    expect(await upload([put('events', uuidv7(), { note_id: uuidv7(), starts_at: now })])).toEqual([
      'NOTE_NOT_FOUND',
    ]);
  });
});
