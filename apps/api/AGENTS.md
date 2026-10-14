# apps/api

NestJS 12 (ESM) modular monolith. Read the root [AGENTS.md](../../AGENTS.md) first.

## Local rules

- **Only `AppError` with catalog codes.** Never `throw new Error()` in business code. The global `ProblemDetailsFilter` turns everything into `application/problem+json`.
- **Every route is protected by default.** Mark public ones with `@Public()` and register their OpenAPI path with `...PUBLIC_ROUTE`. Read the caller with `@CurrentUserId()`.
- **Every query filters by `user_id`** with `ownedBy()`; client-sent rows pass `assertOwnedBy()` before any write (`src/shared/db/ownership.ts`). Ownership is the authorization model.
- **Controllers only validate (Zod schemas from `contracts`) and call services.** Services orchestrate: load, call `@echodump/core`, persist. Repositories hold Drizzle queries.
- A module talks to another module only through its exported service, never its repository or controller (dependency-cruiser enforces it).
- Every new route registers its OpenAPI path in `<module>.openapi.ts`; run `pnpm openapi` and commit `openapi.json`.
- New environment variables go in `src/shared/config/env.ts`, `.env.example`, `infra/docker-compose.yml` and [self-hosting](../../docs/guides/self-hosting.md).
- **Logs never contain** request bodies, headers, query strings, note content, field values, passwords or tokens.
- Imports use the `.js` extension (NodeNext ESM).

Tests: Vitest. `src/app.test.ts` runs the real HTTP pipeline (`configureApp`) with fake dependencies; `*.integration.test.ts` use a real Postgres through Testcontainers (`src/testing/start-postgres.ts`; Docker must be running).

Background jobs: register them in `onModuleInit` with `Jobs.register({ name, cron, run })` (`src/shared/jobs/`). `startApp` (`src/start-app.ts`) migrates, runs init hooks, then starts pg-boss; HTTP tests never start it.

Schema changes: edit `src/shared/db/schema/`, run `pnpm db:generate`, commit the migration in `drizzle/`. Migrations run on boot.

Adding a synced table: Drizzle schema with `syncedColumns()`, a migration that also runs `ALTER PUBLICATION powersync ADD TABLE`, a row schema in `contracts` (device SQLite format), the table in `syncedTables` and `SyncService.dispatch`, a query in `infra/powersync/sync-config.yaml`, and the table in the app's PowerSync schema.
