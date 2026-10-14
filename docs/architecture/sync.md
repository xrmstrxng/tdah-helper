# Sync and offline

Status: designed, implemented in Phase 2. Rules for users are in [offline-behavior](../domain/offline-behavior.md).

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
3. **Per-user scoping:** sync rules (or sync streams, whichever the current PowerSync version recommends) send each device only its user's rows.
4. Collections with `offline_attachments` also download full attachments; other attachments download on open and are cached with `expo-image`.
5. **Conflicts:** last write wins, per row.
6. **Upload errors:** the error catalog's `retryable` flag decides. Retryable: retry later. Not retryable: drop the change, show a notice, continue. The queue never blocks forever.
7. **Local-only data:** drafts, `pending_jobs` (attachment uploads), secure-store values.
8. **Durability:** SQLite writes are atomic. Only text being typed is at risk, and autosave covers it (300 ms debounce, save on background, restore on reopen).

## Web

PowerSync has a Web SDK backed by SQLite in WebAssembly. Its maturity, the storage backend it uses and any required headers (for example COOP and COEP for `SharedArrayBuffer`) must be verified against the current docs at the start of Phase 2, and the hosting implications recorded here and in [self-hosting](../guides/self-hosting.md).

## Local service

The PowerSync service is added to [`infra/docker-compose.yml`](../../infra/docker-compose.yml) in Phase 2.
