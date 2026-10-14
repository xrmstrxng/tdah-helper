import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startPostgres } from '../../testing/start-postgres.js';
import { parseEnv } from '../config/env.js';
import { Database } from './database.js';
import { applyMigrations } from './migrate.js';

describe('database migrations', () => {
  let container: StartedPostgreSqlContainer;
  let database: Database;

  beforeAll(async () => {
    container = await startPostgres();
    database = new Database(
      parseEnv({
        DATABASE_URL: container.getConnectionUri(),
        S3_ENDPOINT: 'http://localhost:8333',
        S3_BUCKET: 'unused',
        S3_ACCESS_KEY_ID: 'unused',
        S3_SECRET_ACCESS_KEY: 'unused',
      }),
    );
    await applyMigrations(database.db);
  }, 180_000);

  afterAll(async () => {
    await database.onApplicationShutdown();
    await container.stop();
  });

  it('creates the users and auth tables', async () => {
    const { rows } = await database.pool.query<{ table_name: string }>(
      "select table_name from information_schema.tables where table_schema = 'public' order by 1",
    );
    expect(rows.map((row) => row.table_name)).toEqual(
      expect.arrayContaining(['users', 'auth_sessions', 'auth_accounts', 'auth_jwks']),
    );
  });

  it('is idempotent, so restarting the API is safe', async () => {
    await expect(applyMigrations(database.db)).resolves.toBeUndefined();
  });

  it('has the search extensions from infra/postgres/init', async () => {
    const { rows } = await database.pool.query<{ extname: string }>(
      'select extname from pg_extension',
    );
    expect(rows.map((row) => row.extname)).toEqual(expect.arrayContaining(['unaccent', 'pg_trgm']));
  });
});
