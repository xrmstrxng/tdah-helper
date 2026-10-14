# 0018. Sync-based API surface with generated OpenAPI

- Status: Accepted
- Date: 2026-10-14

## Context

With local-first sync, the app never calls CRUD endpoints.

## Options considered

- **A handful of endpoints (auth, sync token, sync upload, presign, me, health) and an OpenAPI document generated from Zod** (chosen).
- REST CRUD per entity: unused code to maintain.
- GraphQL: no benefit for this surface.

## Decision

REST under `/v1`. OpenAPI generated from the `contracts` schemas, served at `/docs` in development (or with `API_DOCS_ENABLED`), and committed as `apps/api/openapi.json`; CI fails when it is stale.

## Consequences

- API changes are visible in pull request diffs.
- How the document is generated: [ADR 0025](0025-openapi-without-nestjs-zod.md).
