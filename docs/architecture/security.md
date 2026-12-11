# Security

## In place (Phase 0)

- **helmet** on every response. `/docs` gets a relaxed Content Security Policy only so Scalar can load from its CDN.
- **Explicit CORS**: only origins listed in `CORS_ORIGINS` (comma separated). Exposed headers: `x-request-id`, `retry-after`.
- **Environment validated with Zod at boot** ([`env.ts`](../../apps/api/src/shared/config/env.ts)). A missing or invalid variable stops the process with a message naming it.
- **Secrets only in environment variables**, never in the repository. `.env` files are ignored by git; `.env.example` holds safe local values.
- **Request IDs:** a client `x-request-id` is reused only when it is a short plain token (`[A-Za-z0-9._-]`, at most 128 characters); otherwise a UUID is generated. It becomes the `traceId`.
- **Logs never contain** bodies, headers, query strings, note content, field values or tokens ([observability](observability.md)).
- **No internals leak:** unknown errors become `INTERNAL_ERROR` without detail ([errors](errors.md)).

## Authentication

Decision: [ADR 0026](../adr/0026-better-auth-sessions-and-short-lived-jwt.md). Better Auth runs as a library inside the auth module; its HTTP handler is not mounted.

- **Email and password.** Emails are lowercased. Passwords need 8 to 128 characters (length only, no composition rules) and are hashed with **Argon2id** (19 MiB, 2 iterations).
- **Sign-up and sign-in** (`POST /v1/auth/sign-up`, `POST /v1/auth/sign-in`) return a **session token** and an **access token**.
- **Session token:** opaque, stored in `auth_sessions`, valid 7 days and extended (at most once a day) while used. It is the credential for refresh and sign-out only.
- **Access token:** EdDSA JWT valid 15 minutes; `sub` is the user ID and nothing else personal is in it. Signing keys live in `auth_jwks`, private keys encrypted with `BETTER_AUTH_SECRET`.
- A wrong password and an unknown email return the same `INVALID_CREDENTIALS` response.

- **Global guard:** every route requires `Authorization: Bearer <access token>` unless the controller or handler is marked `@Public()` (health checks, sign-up, sign-in). The guard verifies the JWT signature, issuer, audience and expiry locally against the cached JWKS; an unknown key ID reloads the keys once.
- Missing, malformed or forged token: `401 UNAUTHENTICATED`. Expired access token: `401 SESSION_EXPIRED`, the signal for the client to refresh once. The session token is never accepted as an access token.
- Handlers read the caller with `@CurrentUserId()` and pass it to every repository call.

- **Refresh and sign-out** take the session token in the request body, never in a header, so it cannot be confused with an access token. After sign-out the session cannot refresh; an access token already issued stays valid until it expires (at most 15 minutes).

- **Rate limiting:** sign-in and sign-up each allow `AUTH_RATE_LIMIT_PER_MINUTE` requests (default 10) per client IP per minute, counted separately per route. Refresh and sign-out are not limited: they need the session token (a long random secret, nothing to guess) and refresh runs on every app start, so a limit would lock out people sharing one IP. Over the limit: `429 RATE_LIMITED` with `Retry-After` in seconds. Behind a reverse proxy set `TRUST_PROXY=true`, or every client shares the proxy's IP and limit. Counters live in memory, per API process.

- **Sync tokens** (`POST /v1/sync/token`) are signed with the same keys but carry `aud: powersync`, so the API rejects them and PowerSync rejects access tokens.

### In the app

- The **session token** and the user summary are stored with `expo-secure-store` on iOS and Android (Keychain, Keystore), never AsyncStorage. On web they go to `localStorage`, which any script on the page can read; the web build must therefore keep a strict Content Security Policy. The **access token** is kept in memory only.
- After a restart the app is signed in straight from storage, even offline (local-first). It refreshes the access token when it first needs one.
- [`AuthSession`](../../apps/mobile/src/shared/auth/auth-session.ts) refreshes an access token 30 seconds before it expires and shares one refresh between concurrent requests. [`requestAuthorized`](../../apps/mobile/src/shared/api/request-authorized.ts) retries once after `SESSION_EXPIRED`.
- Only a `SESSION_EXPIRED` answer to a refresh signs the user out. A network failure never does.
- Signing out clears local storage first, then tells the API; if the API cannot be reached the session still ends locally and expires on the server within 7 days.
- **Account deletion** (`POST /v1/auth/delete-account`, asked by the maintainer on 2026-12-04 because the App Store requires it): the session token and the password typed again, rate limited like sign-in. Better Auth checks the password; then the files go (every `storage_key` of the user's `attachments` rows, trashed ones included), then the user row, and every table cascades from it (`ON DELETE CASCADE`), sessions included. A file deletion that fails stops the whole thing, so no account disappears leaving files behind. No grace period and no soft delete: the rows are gone when the response arrives. The device then clears itself like a sign-out; nothing happens offline, the API has to say yes first. An access token issued before stays valid for its 15 minutes but finds no user (`401 UNAUTHENTICATED`).

## Authorization model: ownership

- Every query filters by `user_id` with `ownedBy(table, userId)` ([`ownership.ts`](../../apps/api/src/shared/db/ownership.ts)).
- Before writing a row sent by a client, the service loads the existing row and calls `assertOwnedBy(existing, userId)`, which throws `FORBIDDEN` for someone else's row.
- Sync rules scope data per user.
- The upload handler rejects rows not owned by the caller with `FORBIDDEN` and does not apply them.
- No roles in the MVP. Postgres row level security and an admin role are post-MVP.

## Production

- Serve only over HTTPS (TLS terminated by a reverse proxy; see [self-hosting](../guides/self-hosting.md)).
- Set `NODE_ENV=production`, explicit `CORS_ORIGINS`, and leave `API_DOCS_ENABLED` unset unless you want public docs.

## Reporting vulnerabilities

See [SECURITY.md](../../SECURITY.md).

## Added in Phase 7

- **Attachment files** live in object storage under `users/<user id>/attachments/<attachment id>`. The API signs an upload URL (15 minutes, content type and length signed) only for that key, and a device can only point a row at its own key ([attachments](../domain/attachments.md) rule 5). Download URLs last an hour and are signed only for the caller's live, uploaded attachments. The storage is never public.
- **Voice recordings** go to the API over the authenticated route and from there only to the self-hosted Whisper service; they are not stored ([voice capture](../domain/voice-capture.md) rule 5, [ADR 0036](../adr/0036-voice-recordings-are-not-kept.md)).
- **The biometric lock** is a privacy screen on the device, not encryption: locked notes sync and are stored like any other ([lock](../domain/lock.md) rule 7). On the web, locked collections stay locked.
- **Exports** hold every note in plain Markdown; when anything is locked, the export asks to unlock first. The zip goes wherever the user shares it.
