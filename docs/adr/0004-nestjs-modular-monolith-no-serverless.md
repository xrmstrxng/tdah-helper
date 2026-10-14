# 0004. NestJS modular monolith, no serverless

- Status: Accepted
- Date: 2026-10-14

## Context

The backend is small (auth, sync upload, presign, jobs) but must be self-hostable with one command and hold Postgres connections well.

## Options considered

- **NestJS modular monolith** (chosen).
- .NET: two languages and duplicated rules.
- Serverless functions: cold starts, Postgres connection limits, harder self-hosting.
- Microservices: operational cost with no benefit at this size.

## Decision

One NestJS (version 12, ESM) process. Modules are lightweight bounded contexts: each owns its tables and exposes a service; controller, service and repository per module. pg-boss jobs run in the same process.

## Consequences

- One container to deploy and self-host.
- Module boundaries are enforced by dependency-cruiser, not by the network.
