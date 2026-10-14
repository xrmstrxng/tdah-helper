# 0027. PowerSync self-hosted with Postgres bucket storage, Sync Streams and a dedicated sync token

- Status: Accepted
- Date: 2026-10-14
- Refines: [0006](0006-local-first-sqlite-powersync.md)

## Context

ADR 0006 chose PowerSync. Self-hosting needs three choices the brief left open: where PowerSync keeps its sync buckets, how per-user data is selected, and how devices authenticate to it. The current docs and the official self-host demo (checked 2026-10-14, service 1.27.0) offer MongoDB or Postgres bucket storage, Sync Streams (`edition: 3`) and JWT verification through a JWKS URL with RSA, EdDSA or ECDSA keys.

## Options considered

- **Postgres bucket storage in a separate database on the same server** (chosen): no new service to run.
- MongoDB bucket storage: the default in older demos; one more service to host and back up.
- **Sync Streams** with `auth.user_id()` (chosen) instead of the older Sync Rules syntax.
- **A dedicated sync token** (chosen): `POST /v1/sync/token` signs a JWT with audience `powersync` using the same keys as access tokens. Alternative: reuse the access token, which would let a token meant for PowerSync call the API and the other way around.

## Decision

- `journeyapps/powersync-service` (pinned version) runs next to the API. It replicates the `collections`, `notes` and `note_collections` tables through the `powersync` publication (created by an API migration; Postgres runs with `wal_level=logical`) and stores buckets in the `powersync_storage` database.
- One auto-subscribed stream `user_data` selects every synced table `WHERE user_id = auth.user_id()`. Soft-deleted rows are included: they are the Trash and the deletion tombstones.
- PowerSync verifies tokens with the API's public JWKS at `GET /v1/auth/jwks`. Sync tokens have `aud: powersync`, `sub` (user ID), `iat`, a `kid` header and a 15 minute lifetime. The API's guard rejects them; PowerSync rejects access tokens (wrong audience).

## Consequences

- Self-hosting needs Postgres with logical replication and a role allowed to replicate; documented in [self-hosting](../guides/self-hosting.md).
- Every new synced table must be added to the publication and to `infra/powersync/sync-config.yaml`.
- Changing `sync-config.yaml` requires restarting the PowerSync service.
- Expo Go can only run PowerSync on an in-memory adapter (alpha), so persistence is tested on web or a development build.
