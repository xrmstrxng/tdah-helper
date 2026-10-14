import type { NestExpressApplication } from '@nestjs/platform-express';
import { Database } from './shared/db/database.js';
import { applyMigrations } from './shared/db/migrate.js';
import { Jobs } from './shared/jobs/jobs.js';

/**
 * Everything that must happen before the API serves requests, in this order: migrate the
 * database, run module init hooks (where modules register their jobs), then start the jobs.
 */
export async function startApp(app: NestExpressApplication): Promise<void> {
  await applyMigrations(app.get(Database).db);
  await app.init();
  await app.get(Jobs).start();
}
