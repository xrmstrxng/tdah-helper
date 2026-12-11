import { Writable } from 'node:stream';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import type { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type request from 'supertest';
import { AppModule } from '../app.module.js';
import { configureApp } from '../configure-app.js';
import { Database } from '../shared/db/database.js';
import { applyMigrations } from '../shared/db/migrate.js';
import { ObjectStorage } from '../shared/storage/object-storage.js';
import { FakeObjectStorage } from './fake-object-storage.js';
import { startPostgres } from './start-postgres.js';
import { createTestEnv } from './test-env.js';

export interface IntegrationApp {
  app: NestExpressApplication;
  server: Parameters<typeof request>[0];
  /** Every log line written while the app ran, for "no secrets in logs" assertions. */
  logs: string[];
  /** The faked object storage, to check which files were removed. */
  storage: FakeObjectStorage;
  close: () => Promise<void>;
}

/** The real app on a real Postgres (Testcontainers). Object storage is faked. */
export async function createIntegrationApp(
  envOverrides: Record<string, string> = {},
): Promise<IntegrationApp> {
  const container: StartedPostgreSqlContainer = await startPostgres();
  const logs: string[] = [];
  const logStream = new Writable({
    write(chunk: Buffer, _encoding, done) {
      logs.push(chunk.toString());
      done();
    },
  });
  const env = createTestEnv({
    LOG_LEVEL: 'info',
    // Tests send many auth requests from one IP; the throttling test lowers this.
    AUTH_RATE_LIMIT_PER_MINUTE: '1000',
    DATABASE_URL: container.getConnectionUri(),
    ...envOverrides,
  });
  const storage = new FakeObjectStorage();
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule.register(env, { logDestination: logStream })],
  })
    .overrideProvider(ObjectStorage)
    .useValue(storage)
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({ bufferLogs: true });
  configureApp(app, env);
  await applyMigrations(app.get(Database).db);
  await app.init();
  return {
    app,
    server: app.getHttpServer() as Parameters<typeof request>[0],
    logs,
    storage,
    close: async () => {
      await app.close();
      await container.stop();
    },
  };
}
