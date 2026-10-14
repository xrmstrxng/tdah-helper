# 0016. Email and password first, ownership as authorization

- Status: Accepted
- Date: 2026-10-14

## Context

Self-hosted instances must work without third-party identity providers. There are no shared resources in the MVP.

## Options considered

- **Email and password through Better Auth (or equivalent), ownership checks everywhere** (chosen).
- Google sign-in first: does not work fully local.
- Roles and permissions: no use case yet.

## Decision

Email and password first; Google later as configuration. Short-lived access token, rotating refresh token, secure-store on device. Global guard, `@Public()` to opt out. Every query filters by `user_id`; uploads of rows owned by someone else fail with `FORBIDDEN`.

## Consequences

- The auth library choice is verified against current NestJS 12 and Expo integration at the start of Phase 1.
- Row level security stays post-MVP.
