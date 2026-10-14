import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import type { Db } from './database.js';

// Same relative path from src/shared/db and dist/shared/db.
const MIGRATIONS_FOLDER = fileURLToPath(new URL('../../../drizzle', import.meta.url));

/**
 * Applies pending SQL migrations from apps/api/drizzle. Runs on boot so a self-hosted
 * instance upgrades by restarting. Assumes a single API instance migrates at a time.
 */
export async function applyMigrations(db: Db): Promise<void> {
  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}
