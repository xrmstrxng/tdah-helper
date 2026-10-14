# Security

## In place (Phase 0)

- **helmet** on every response. `/docs` gets a relaxed Content Security Policy only so Scalar can load from its CDN.
- **Explicit CORS**: only origins listed in `CORS_ORIGINS` (comma separated). Exposed headers: `x-request-id`, `retry-after`.
- **Environment validated with Zod at boot** ([`env.ts`](../../apps/api/src/shared/config/env.ts)). A missing or invalid variable stops the process with a message naming it.
- **Secrets only in environment variables**, never in the repository. `.env` files are ignored by git; `.env.example` holds safe local values.
- **Request IDs:** a client `x-request-id` is reused only when it is a short plain token (`[A-Za-z0-9._-]`, at most 128 characters); otherwise a UUID is generated. It becomes the `traceId`.
- **Logs never contain** bodies, headers, query strings, note content, field values or tokens ([observability](observability.md)).
- **No internals leak:** unknown errors become `INTERNAL_ERROR` without detail ([errors](errors.md)).

## Planned (Phase 1)

- **Email and password first**, through **Better Auth** (or an equivalent, verified against current NestJS and Expo integration), so adding Google sign-in later is configuration. Argon2 hashing via the library.
- Short-lived access token and rotating refresh token. On the device, tokens live in `expo-secure-store` (never AsyncStorage or localStorage on native); on web, follow the library's recommendation.
- **Global auth guard:** every route requires authentication by default; public routes opt out with `@Public()`.
- **Rate limiting** on auth routes with `@nestjs/throttler` (429 `RATE_LIMITED` with `Retry-After`).

## Authorization model: ownership

- Every query filters by `user_id`.
- Sync rules scope data per user.
- The upload handler rejects rows not owned by the caller with `FORBIDDEN` and does not apply them.
- No roles in the MVP. Postgres row level security and an admin role are post-MVP.

## Production

- Serve only over HTTPS (TLS terminated by a reverse proxy; see [self-hosting](../guides/self-hosting.md)).
- Set `NODE_ENV=production`, explicit `CORS_ORIGINS`, and leave `API_DOCS_ENABLED` unset unless you want public docs.

## Reporting vulnerabilities

See [SECURITY.md](../../SECURITY.md).
