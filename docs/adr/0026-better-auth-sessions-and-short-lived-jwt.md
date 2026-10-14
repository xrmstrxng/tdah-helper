# 0026. Better Auth sessions with short-lived JWTs instead of rotating refresh tokens

- Status: Accepted
- Date: 2026-10-14
- Refines: [0016](0016-auth-email-first-ownership-model.md)

## Context

ADR 0016 asked for a short-lived access token and a **rotating** refresh token, through Better Auth "or equivalent" so that Google sign-in later is configuration. Better Auth 1.7 does not rotate refresh tokens. Its model is an opaque **session token** stored in the database (7 days, extended while in use, revocable) plus an optional **JWT plugin** that issues 15-minute tokens signed with keys published as JWKS.

## Options considered

- **Better Auth: session token as the long-lived credential, 15-minute JWT as the access token** (chosen by the maintainer).
- Custom auth with Argon2 and jose: matches ADR 0016 exactly (rotation with reuse detection), but Google sign-in would need a hand-written OAuth flow.

## Decision

- Better Auth is used **as a server-side library** from our own NestJS controllers under `/v1/auth/*`. Its HTTP handler is not mounted, so every response keeps our Zod validation, Problem Details errors, throttling and OpenAPI document. Better Auth errors are mapped to catalog codes (`EMAIL_TAKEN`, `INVALID_CREDENTIALS`, `SESSION_EXPIRED`).
- **Session token** (opaque, 7 days, extended at most once a day while used, deleted on sign-out): only sent to `POST /v1/auth/refresh` and `POST /v1/auth/sign-out`.
- **Access token**: an EdDSA JWT valid for 15 minutes (`sub` is the user ID), sent as `Authorization: Bearer` to every other route. The API verifies it locally against the stored JWKS. The same token format will authenticate the device to PowerSync in Phase 2.
- Passwords are hashed with **Argon2id** (`@node-rs/argon2`) instead of Better Auth's default scrypt.
- Tables: Better Auth's user model maps to `users`; its session, account, verification and JWKS models map to `auth_*` tables. IDs are UUID v7.
- Better Auth's own rate limiter is off; `@nestjs/throttler` limits the auth routes.

## Consequences

- No refresh token rotation and no reuse detection. A stolen session token works until it expires or the user signs out; sessions are listed and revocable server-side, which partly compensates.
- After sign-out, an already issued access token stays valid for up to 15 minutes.
- Google sign-in (post-MVP) means mounting Better Auth's OAuth callback route and adding the provider configuration.
- `BETTER_AUTH_SECRET` (encrypts the JWKS private keys) and `API_PUBLIC_URL` (JWT issuer and audience) become required environment variables.
