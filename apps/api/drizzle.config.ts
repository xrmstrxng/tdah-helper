import { defineConfig } from 'drizzle-kit';

// `pnpm db:generate` writes a SQL migration to ./drizzle after a schema change. Commit it.
// The API applies pending migrations on boot (src/shared/db/migrate.ts).
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/shared/db/schema/index.ts',
  out: './drizzle',
});
