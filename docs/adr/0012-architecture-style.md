# 0012. Functional core, imperative shell, DDD light

- Status: Accepted
- Date: 2026-10-14

## Context

Writes happen first on the device, so invariants cannot live in server-side entities. The team is small.

## Options considered

- **Functional core and imperative shell, DDD light** (chosen).
- Full Clean Architecture: entities, mappers and use-case classes per action add layers without benefit here.
- Anemic services with rules scattered in controllers and hooks: rules would diverge between device and server.

## Decision

Pure rules in `packages/core` (now and timezone as parameters), called on device before writing and on the API when receiving uploads. Shells: NestJS modules and app features. Ubiquitous language, value objects as Zod schemas, aggregates as a thinking tool only. Ports and adapters only where two real implementations exist.

## Consequences

- Rules are easy to test without mocks.
- If one module gets complex, extract use cases for that module only.
