# API

A small **REST API**. The app reads and writes its local SQLite and PowerSync syncs it, so there is **no CRUD endpoint per entity** ([ADR 0018](../adr/0018-sync-based-api-surface-openapi.md)).

## Endpoints

| Endpoint                       | Purpose                                                                                                                                                 | Status  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `GET /health/live`             | Process is up. Never touches dependencies.                                                                                                              | Phase 0 |
| `GET /health/ready`            | Postgres and object storage answer (2 s timeout each). 503 `SERVICE_UNAVAILABLE` otherwise.                                                             | Phase 0 |
| `GET /docs`                    | Scalar API reference. On in development, elsewhere only with `API_DOCS_ENABLED=true`.                                                                   | Phase 0 |
| `GET /openapi.json`            | The OpenAPI document. Same flag as `/docs`.                                                                                                             | Phase 0 |
| `POST /v1/auth/sign-up`        | Creates an account (name, email, password, timezone, locale) and returns a session (201)                                                                | Phase 1 |
| `POST /v1/auth/sign-in`        | Starts a session (200)                                                                                                                                  | Phase 1 |
| `POST /v1/auth/refresh`        | Body `{ sessionToken }`. A new access token for a live session; extends the session. `SESSION_EXPIRED` when the session ended                           | Phase 1 |
| `POST /v1/auth/sign-out`       | Body `{ sessionToken }`. Ends the session (204, also when it already ended)                                                                             | Phase 1 |
| `GET /v1/me`                   | The signed-in user: id, email, name, timezone, locale                                                                                                   | Phase 1 |
| `POST /v1/sync/token`          | Returns the PowerSync endpoint and a 15 minute token with audience `powersync` ([ADR 0027](../adr/0027-powersync-self-hosted-with-postgres-storage.md)) | Phase 2 |
| `GET /v1/auth/jwks`            | Public keys that verify access and sync tokens; PowerSync's `jwks_uri`. Public, not rate limited                                                        | Phase 2 |
| `POST /v1/sync/upload`         | Receives device changes; each one is validated with `contracts` and `core` and applied by the owning module's service                                   | Phase 2 |
| `POST /v1/attachments/presign` | Presigned upload URL to object storage                                                                                                                  | Phase 7 |

Health endpoints live outside the `/v1` prefix so infrastructure probes never change with API versions.

## Conventions

- Every route requires `Authorization: Bearer <access token>` unless marked `@Public()` ([security](security.md)). In the OpenAPI document the bearer requirement is global and public routes register `...PUBLIC_ROUTE`.
- Request bodies are validated with Zod schemas from `contracts`. A failure becomes `VALIDATION_FAILED` with `errors[]`.
- Every error is RFC 9457 Problem Details ([errors](errors.md)).
- Every response carries `x-request-id`; send one in the request to correlate client and server logs.

## OpenAPI

- Generated from the Zod schemas in `contracts` with `@asteasolutions/zod-to-openapi` (OpenAPI 3.1). No decorator DTOs, nothing declared twice ([ADR 0025](../adr/0025-openapi-without-nestjs-zod.md)).
- Each module registers its paths in `<module>.openapi.ts`; [`apps/api/src/openapi/build-openapi-document.ts`](../../apps/api/src/openapi/build-openapi-document.ts) assembles them.
- `pnpm openapi` writes [`apps/api/openapi.json`](../../apps/api/openapi.json). It is committed so API changes show up in pull request diffs, and CI fails when it is stale.
- `info.version` is the API surface version (`v1`), not the package version, so releases do not make the file stale.
