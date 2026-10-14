# 0003. TypeScript end to end with shared Zod schemas

- Status: Accepted
- Date: 2026-10-14

## Context

Rules must be identical on device and server, and payloads must be validated at every boundary.

## Options considered

- **TypeScript everywhere with Zod schemas in `contracts`** (chosen).
- Separate languages per layer: duplicated rules and types.
- TypeScript types without runtime validation: unsafe at boundaries.

## Decision

TypeScript in every package with `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. Zod schemas in `packages/contracts` are the single definition of payloads, values and the OpenAPI document.

## Consequences

- Types and validation come from one place.
- Strict flags make some code more verbose (explicit `undefined` handling).
