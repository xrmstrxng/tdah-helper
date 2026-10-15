import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './app.module.js';
import { TRASH_PURGE_JOB } from './modules/trash/trash-purge.job.js';
import { Database } from './shared/db/database.js';
import { ObjectStorage } from './shared/storage/object-storage.js';
import { startApp } from './start-app.js';
import { startPostgres } from './testing/start-postgres.js';
import { createTestEnv } from './testing/test-env.js';

// Same sequence as main.ts. Starting jobs before module init once scheduled nothing.
describe('startApp (Postgres)', () => {
  let container: StartedPostgreSqlContainer;
  let app: NestExpressApplication;

  beforeAll(async () => {
    container = await startPostgres();
    const env = createTestEnv({ DATABASE_URL: container.getConnectionUri() });
    const moduleRef = await Test.createTestingModule({ imports: [AppModule.register(env)] })
      .overrideProvider(ObjectStorage)
      .useValue({ ping: () => Promise.resolve() })
      .compile();
    app = moduleRef.createNestApplication<NestExpressApplication>({ bufferLogs: true });
    await startApp(app);
  }, 180_000);

  afterAll(async () => {
    await app.close();
    await container.stop();
  });

  it('migrates the database and schedules the jobs modules registered', async () => {
    const { rows } = await app
      .get(Database)
      .pool.query<{ name: string }>('select name from pgboss.schedule');
    expect(rows.map((row) => row.name)).toContain(TRASH_PURGE_JOB);
  });
});
