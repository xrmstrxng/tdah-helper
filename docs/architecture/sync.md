# Sync and offline

Status: the server side runs (Phase 2); the device side is being built. Decisions: [ADR 0006](../adr/0006-local-first-sqlite-powersync.md), [ADR 0027](../adr/0027-powersync-self-hosted-with-postgres-storage.md). Rules for users are in [offline-behavior](../domain/offline-behavior.md).

## Flow

```mermaid
sequenceDiagram
  participant UI as Screen (hook)
  participant DB as Local SQLite
  participant Q as PowerSync upload queue
  participant API as /v1/sync/upload
  participant PG as Postgres
  participant PS as PowerSync service
  UI->>DB: write (validated by core)
  DB-->>UI: live query updates the screen
  DB->>Q: change enqueued
  Q->>API: upload when online
  API->>API: validate with contracts + core, check ownership
  API->>PG: apply through the owning module's service
  PG->>PS: replication
  PS->>DB: sync stream to every device of the user
```

## Rules

1. **Reads always come from local SQLite**; screens update through live queries.
2. **Writes go to SQLite immediately** and into PowerSync's upload queue. Uploads go to `/v1/sync/upload` when online. The API re-validates with the same `core` rules the device used.
3. **Per-user scoping:** one auto-subscribed Sync Stream (`infra/powersync/sync-config.yaml`) selects every synced table `WHERE user_id = auth.user_id()`. Soft-deleted rows are included as Trash and tombstones.
4. Collections with `offline_attachments` also download full attachments; other attachments download on open and are cached with `expo-image`.
5. **Conflicts:** last write wins, per row.
6. **Upload errors:** `/v1/sync/upload` answers per change. `rejected` (validation, `FORBIDDEN`, not found, unknown table) means drop the change, show a notice and continue; the next sync replaces the local row with the server's. A 5xx or network failure means retry the whole batch later, which is safe because every change is idempotent (PUT is an upsert, PATCH sets values, DELETE soft-deletes). The queue never blocks forever.
   - PUT validates the full row; PATCH validates only the columns sent, so defaults never overwrite stored values. `user_id` and `system_key` are never taken from the device.
   - A membership (`note_collections`) may only link the caller's own note to the caller's own collection.
7. **Local-only data:** drafts, `pending_jobs` (attachment uploads), secure-store values.
8. **Durability:** SQLite writes are atomic. Only text being typed is at risk, and autosave covers it (300 ms debounce, save on background, restore on reopen).

## Web

PowerSync has a Web SDK backed by SQLite in WebAssembly. Its maturity, the storage backend it uses and any required headers (for example COOP and COEP for `SharedArrayBuffer`) must be verified against the current docs at the start of Phase 2, and the hosting implications recorded here and in [self-hosting](../guides/self-hosting.md).

## Service

- `journeyapps/powersync-service` runs in [`infra/docker-compose.yml`](../../infra/docker-compose.yml) with [`infra/powersync/service.yaml`](../../infra/powersync/service.yaml).
- It replicates the tables in the `powersync` publication (created by an API migration; Postgres runs with `wal_level=logical`) and keeps its buckets in the `powersync_storage` database on the same server.
- Devices call `POST /v1/sync/token` for credentials. PowerSync verifies the token against `GET /v1/auth/jwks`.
- Rows arrive in SQLite format: UUIDs and timestamps as text (ISO 8601), booleans as 0 or 1, JSON as text. The row schemas in `packages/contracts` read exactly this format.
