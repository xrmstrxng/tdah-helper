# 0025. OpenAPI with zod-to-openapi, served by Scalar

- Status: Accepted
- Date: 2026-10-14

## Context

OpenAPI must come from the Zod schemas in `contracts`. The brief named nestjs-zod or zod-to-openapi. nestjs-zod 5 does not yet support NestJS 12 (its peer range stops at 11).

## Options considered

- **`@asteasolutions/zod-to-openapi` with a registry per module** (chosen).
- nestjs-zod: blocked by the NestJS 12 peer range.
- `@nestjs/swagger` decorators: duplicates every schema as a DTO class.

## Decision

Each module registers its paths in `<module>.openapi.ts`; `buildOpenApiDocument()` generates OpenAPI 3.1, naming schemas with Zod `.meta({ id })`. Scalar (`@scalar/nestjs-api-reference`) renders `/docs` with a CSP relaxed only on that route. Request validation uses Zod schemas from `contracts` directly (a small pipe is added in Phase 1 when the first body arrives).

## Consequences

- Paths are declared next to their controller, not inferred from decorators, so a route without registration does not appear in the docs. Reviewers check this.
- Revisit nestjs-zod when it supports NestJS 12.
