# apps/api

NestJS 12 (ESM) modular monolith. Read the root [AGENTS.md](../../AGENTS.md) first.

## Local rules

- **Only `AppError` with catalog codes.** Never `throw new Error()` in business code. The global `ProblemDetailsFilter` turns everything into `application/problem+json`.
- **Every query filters by `user_id`.** Ownership is the authorization model.
- **Controllers only validate (Zod schemas from `contracts`) and call services.** Services orchestrate: load, call `@echodump/core`, persist. Repositories hold Drizzle queries.
- A module talks to another module only through its exported service, never its repository or controller (dependency-cruiser enforces it).
- Every new route registers its OpenAPI path in `<module>.openapi.ts`; run `pnpm openapi` and commit `openapi.json`.
- New environment variables go in `src/shared/config/env.ts`, `.env.example`, `infra/docker-compose.yml` and [self-hosting](../../docs/guides/self-hosting.md).
- **Logs never contain** request bodies, headers, query strings, note content, field values, passwords or tokens.
- Imports use the `.js` extension (NodeNext ESM).

Tests: Vitest. `src/app.test.ts` runs the real HTTP pipeline (`configureApp`) with fake dependencies; integration tests with Testcontainers start in Phase 1.
