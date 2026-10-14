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
- [x] Ownership helpers for repositories
- [x] `GET /v1/me`
- [x] Testcontainers integration tests
- [x] Mobile sign-up and sign-in screens
- [x] Token storage and auth state handling in the app
- [x] Docs audit and review summary

## Acceptance criteria

| Criterion                                                       | How it is verified                                                                                                                                                                                                                                           | Result                                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| Sign up returns 201                                             | `auth.integration.test.ts` (Postgres 18 via Testcontainers)                                                                                                                                                                                                  | Pass                                                                            |
| A duplicate email returns 409 `EMAIL_TAKEN`                     | same                                                                                                                                                                                                                                                         | Pass                                                                            |
| A wrong password returns 401 `INVALID_CREDENTIALS`              | same (an unknown email gets the identical response)                                                                                                                                                                                                          | Pass                                                                            |
| A protected route without a token returns 401 `UNAUTHENTICATED` | same (also forged tokens and session tokens used as access tokens)                                                                                                                                                                                           | Pass                                                                            |
| An expired access token is refreshed                            | same: clock moved 16 minutes, `/v1/me` returns `SESSION_EXPIRED`, `/v1/auth/refresh` returns a new token that works. App side: `auth-session.test.ts` and `request-authorized.test.ts` (refresh once, retry once)                                            | Pass                                                                            |
| More than N failed sign-ins return 429 with `Retry-After`       | `auth-rate-limit.integration.test.ts` with N = 3                                                                                                                                                                                                             | Pass                                                                            |
| Logs contain no passwords or tokens                             | `auth.integration.test.ts` captures every log line of the run and searches for the password, session token, access token, `Bearer` and Argon2 hashes                                                                                                         | Pass                                                                            |
| App: sign up, close, reopen, still signed in; sign out works    | Web build driven in a real browser (Edge through playwright-core) against the docker compose API, in Portuguese: sign-up, page reload still on Home, sign-out back to Sign in with storage cleared, wrong password shows the translated error, sign-in again | Pass on web. iOS and Android not run (no simulator or emulator on this machine) |

## Progress log

- **2026-10-14**: Phase started after Phase 0 approval. The maintainer chose Better Auth over custom auth: a revocable 7-day session plus a 15-minute JWT replaces the rotating refresh token from the brief (recorded in ADR 0026 with the auth task).
- **2026-10-14**: Drizzle 0.45 (stable) with migrations applied on boot; schema generated with the Better Auth CLI as a reference, then rewritten with UUID v7 and `timestamptz`. pnpm 12 failed `install` on unapproved build scripts; they are now explicitly denied (none are needed).
- **2026-10-14**: Better Auth is used as a library from our own controllers so every response keeps Problem Details, Zod validation, throttling and OpenAPI. Argon2id through `@node-rs/argon2` (prebuilt binaries).
- **2026-10-14**: The guard verifies access tokens locally with jose against Better Auth's JWKS, so expired tokens return `SESSION_EXPIRED` instead of a generic 401.
- **2026-10-14**: The size alarm on `registerAuthPaths` revealed two responsibilities; `/v1/me` moved to `me.openapi.ts`.
- **2026-10-14**: Found that `late` text on `bg` reaches only 1.15:1 in Editorial dark and 1.32:1 in Red Wine dark. Errors now render `late` on `lateBg` (the tested pair) and the token comment and themes doc say so.
- **2026-10-14**: Verified end to end on web against the docker compose stack.

## Review summary

### What was built

- **API:** `POST /v1/auth/sign-up`, `/sign-in`, `/refresh`, `/sign-out` and `GET /v1/me`. Every other route requires a Bearer access token (global guard, `@Public()` to opt out). Passwords hashed with Argon2id. Rate limit per IP and route with `Retry-After`. Ownership helpers (`ownedBy`, `assertOwnedBy`) ready for Phase 2. Drizzle with migrations on boot. OpenAPI covers every route with the bearer scheme.
- **App:** Sign in and Sign up screens (EN and PT-BR, Minimal theme), routes protected with `Stack.Protected`, session token in `expo-secure-store` (localStorage on web), access token in memory, refresh once on expiry, sign-out from Browse. Offline never signs anyone out.
- **Design system:** `TextField` atom and a regular button size.
- **Tests:** API 50 (most against real Postgres), app 31, contracts 12, plus the repository rule tests.

### How to try it

```sh
docker compose -f infra/docker-compose.yml up -d --build
pnpm --filter @echodump/mobile web          # http://localhost:8081
open http://localhost:3000/docs             # try the auth routes
pnpm test                                   # needs Docker running for the integration tests
```

### Deviations from the plan

- **No rotating refresh token** ([ADR 0026](../adr/0026-better-auth-sessions-and-short-lived-jwt.md), chosen by the maintainer): a revocable 7-day session plus a 15-minute JWT.
- **Better Auth's HTTP handler is not mounted;** we call it as a library. Google sign-in later will need its OAuth callback route mounted.
- **Session token in the request body** of refresh and sign-out, never in a header.
- **Web stores the session token in `localStorage`** (no secure storage on web); documented in [security](../architecture/security.md).
- **Sign-out lives at the bottom of Browse** for now, because Home must show only two actions.
- **New environment variables:** `BETTER_AUTH_SECRET` (required), `API_PUBLIC_URL`, `AUTH_RATE_LIMIT_PER_MINUTE`, `TRUST_PROXY`; and `EXPO_PUBLIC_API_URL` in the app.

### Not verified on this machine

- iOS simulator and Android emulator (secure store on device). The web flow was verified in a browser.

### Open questions for the maintainer

1. Rate limit default of 10 requests per minute per IP and route: fine, or stricter for sign-in?
2. ~~Optional name on sign-up?~~ Answered: the name is required (changed on 2026-10-14).
3. Password rule is length only (8 to 128). Do you also want a check against known breached passwords (post-MVP candidate)?

### Approval

Approved by the maintainer on 2026-10-14 after testing on an iPhone with Expo Go. Follow-ups done before approval: name required on sign-up, password confirmation, show and hide password, smaller centered home buttons with rounded corners. Questions 1 and 3 stay open; the defaults (10 requests per minute, length-only passwords) remain.
