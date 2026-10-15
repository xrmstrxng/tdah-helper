import request from 'supertest';
import { v7 as uuidv7 } from 'uuid';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Database } from '../../shared/db/database.js';
import { Jobs } from '../../shared/jobs/jobs.js';
import { createIntegrationApp, type IntegrationApp } from '../../testing/create-integration-app.js';
import { TRASH_PURGE_JOB } from './trash-purge.job.js';
import { TrashService } from './trash.service.js';

const now = new Date('2026-11-30T12:00:00.000Z');
const daysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();

describe('trash purge (Postgres)', () => {
  let harness: IntegrationApp;
  const ids = { old: uuidv7(), recent: uuidv7(), alive: uuidv7(), oldCollection: uuidv7() };

  async function query<Row>(sql: string, params: unknown[] = []) {
    const { rows } = await harness.app.get(Database).pool.query(sql, params);
    return rows as Row[];
  }

  beforeAll(async () => {
    harness = await createIntegrationApp();
    const signUp = await request(harness.server).post('/v1/auth/sign-up').send({
      name: 'Ana',
      email: 'ana@example.com',
      password: 'correct horse battery',
      timezone: 'America/Sao_Paulo',
      locale: 'pt-BR',
    });
    const { accessToken } = signUp.body as { accessToken: string };
    const row = (deletedAt: string | null) => ({
      content: 'x',
      created_at: daysAgo(40),
      updated_at: daysAgo(40),
      last_touched_at: daysAgo(40),
      deleted_at: deletedAt,
    });
    await request(harness.server)
      .post('/v1/sync/upload')
      .set('authorization', `Bearer ${accessToken}`)
      .send({
        operations: [
          { op: 'PUT', table: 'notes', id: ids.old, data: row(daysAgo(31)) },
          { op: 'PUT', table: 'notes', id: ids.recent, data: row(daysAgo(29)) },
          { op: 'PUT', table: 'notes', id: ids.alive, data: row(null) },
          {
            op: 'PUT',
            table: 'collections',
            id: ids.oldCollection,
            data: {
              name: 'Old',
              created_at: daysAgo(40),
              updated_at: daysAgo(40),
              deleted_at: daysAgo(35),
            },
          },
          {
            op: 'PUT',
            table: 'note_collections',
            id: uuidv7(),
            data: {
              note_id: ids.alive,
              collection_id: ids.oldCollection,
              created_at: daysAgo(40),
              updated_at: daysAgo(40),
            },
          },
        ],
      });
  }, 180_000);

  afterAll(async () => {
    await harness.close();
  });

  it('removes only what stayed in Trash more than 30 days (notes and collections rule 25)', async () => {
    await harness.app.get(TrashService).purge(now);
    const notes = await query<{ id: string }>('select id from notes order by id');
    expect(notes.map((note) => note.id).sort()).toEqual([ids.recent, ids.alive].sort());
  });

  it('keeps the notes of a purged collection; they fall back to the Inbox (rule 26)', async () => {
    expect(await query('select id from collections where id = $1', [ids.oldCollection])).toEqual(
      [],
    );
    expect(await query('select id from note_collections where note_id = $1', [ids.alive])).toEqual(
      [],
    );
    expect(await query('select id from notes where id = $1', [ids.alive])).toHaveLength(1);
  });

  it('schedules the daily purge job in pg-boss', async () => {
    await harness.app.get(Jobs).start();
    const schedules = await query<{ name: string; cron: string }>(
      'select name, cron from pgboss.schedule',
    );
    expect(schedules).toContainEqual({ name: TRASH_PURGE_JOB, cron: '0 3 * * *' });
  });
});
