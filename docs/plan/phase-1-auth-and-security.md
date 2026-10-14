# Phase 1: Auth and security

## Goal

Sign up, sign in and stay signed in; every route protected by default.

## In scope

- Auth library setup (email and password, Argon2), verified against current NestJS 12 and Expo docs (Better Auth or an equivalent; record the choice in an ADR if it differs from [ADR 0016](../adr/0016-auth-email-first-ownership-model.md)).
- `users` table and Drizzle setup with migrations.
- Global auth guard and `@Public()`.
- Refresh token rotation.
- Throttling on auth routes (`@nestjs/throttler`, 429 with `Retry-After`).
- Auth error codes already in the catalog; Zod validation pipe for request bodies.
- Ownership helpers for repositories (every query filters by `user_id`).
- Mobile sign-in and sign-up screens (theme and i18n).
- Tokens in `expo-secure-store` (web: the library's recommendation).
- Auth state handling: expired session, refresh once, then the sign-in screen.
- `GET /v1/me`.
- Testcontainers setup for API integration tests.

## Out of scope

Google sign-in, password reset by email, account deletion, roles, row level security.

## Tasks

- [x] Drizzle and migrations with the `users` table
- [x] Auth library with email and password and Argon2 (sign-up and sign-in endpoints, Zod validation pipe)
- [x] Global guard, `@Public()` and the Zod validation pipe
- [x] Refresh and sign-out (no rotation, see ADR 0026)
- [x] Throttling on auth routes
- [ ] Ownership helpers for repositories
- [x] `GET /v1/me`
- [ ] Testcontainers integration tests
- [ ] Mobile sign-up and sign-in screens
- [ ] Token storage and auth state handling in the app
- [ ] Docs audit and review summary

## Acceptance criteria

Integration tests (Testcontainers) prove:

- Sign up returns 201.
- A duplicate email returns 409 `EMAIL_TAKEN`.
- A wrong password returns 401 `INVALID_CREDENTIALS`.
- A protected route without a token returns 401 `UNAUTHENTICATED`.
- An expired access token is refreshed.
- More than N failed sign-ins return 429 with `Retry-After`.
- Logs contain no passwords or tokens.

App: sign up, close the app, reopen: still signed in. Sign out works.

## Progress log

- **2026-10-14**: Phase started after Phase 0 approval. The maintainer chose Better Auth over custom auth: a revocable 7-day session plus a 15-minute JWT replaces the rotating refresh token from the brief (recorded in ADR 0026 with the auth task).

## Review summary

_Filled at the end of the phase._
