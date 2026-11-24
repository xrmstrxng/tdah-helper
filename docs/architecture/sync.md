# Sync and offline

Status: running since Phase 2. Decisions: [ADR 0006](../adr/0006-local-first-sqlite-powersync.md), [ADR 0027](../adr/0027-powersync-self-hosted-with-postgres-storage.md). Rules for users are in [offline-behavior](../domain/offline-behavior.md).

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
3. **Per-user scoping:** the auto-subscribed Sync Stream `user_data` (`infra/powersync/sync-config.yaml`) selects every synced table `WHERE user_id = auth.user_id()`. Soft-deleted rows are included as Trash and tombstones. A second stream, `app_defaults`, sends everyone the app's default field suggestions (`field_suggestions WHERE user_id IS NULL`), which are read-only (`FORBIDDEN` on upload).
4. Collections with `offline_attachments` also download full attachments; other attachments download on open and are cached with `expo-image`.
5. **Conflicts:** last write wins, per row.
6. **Upload errors:** `/v1/sync/upload` answers per change. `rejected` (validation, `FORBIDDEN`, not found, unknown table) means drop the change, show a notice and continue; the next sync replaces the local row with the server's. A 5xx or network failure means retry the whole batch later, which is safe because every change is idempotent (PUT is an upsert, PATCH sets values, DELETE soft-deletes). The queue never blocks forever.
   - PUT validates the full row; PATCH validates only the columns sent, so defaults never overwrite stored values. `user_id` and `system_key` are never taken from the device.
   - A membership (`note_collections`) may only link the caller's own note to the caller's own collection. Links (`note_links`) and tags on collections (`collection_tags`) follow the same rule.
   - Collections, links and tags are checked with the `core` rules on upload: `COLLECTION_CYCLE`, `COLLECTION_DEPTH_EXCEEDED`, `SYSTEM_COLLECTION_PROTECTED` (on DELETE and on a PATCH that sets `deleted_at`), `NOTE_LINK_TO_SELF`, `TAG_NAME_TAKEN`.
   - Events, occurrences and reminders hang off the caller's own note, person or event. An event's `rrule` must parse (`INVALID_RECURRENCE_RULE`); an occurrence's day must be one the series produces in the user's timezone (`OCCURRENCE_NOT_IN_SERIES`).
   - **One row per pair** in join tables (`note_collections`, `note_links`, `collection_tags`, `event_occurrences` by event and day, and `mood_entries` by day; `user_preferences` is one row per user and `notification_settings` one per user and type). The device brings back the existing row (even one removed earlier) instead of inserting a second one ([`pair-rows.ts`](../../apps/mobile/src/shared/sync/pair-rows.ts)). If two devices still create different rows for the same pair, the API rejects the second with `SYNC_INVALID_OPERATION` instead of hitting the unique index, so the queue never blocks; both devices then converge on the first row.
7. **Local-only data:** drafts, attachment files waiting to upload (the queue is their `pending` rows), secure-store values.
8. **Durability:** SQLite writes are atomic. Only text being typed is at risk, and autosave covers it (300 ms debounce, save on background, restore on reopen).

## On the device

- [`app-schema.ts`](../../apps/mobile/src/shared/sync/app-schema.ts) declares the synced tables plus the device-only `drafts` table.
- [`open-database.ts`](../../apps/mobile/src/shared/sync/open-database.ts) picks the SQLite engine: **OP-SQLite** in development and production builds; **Expo Go** gets PowerSync's JavaScript adapter, which keeps data **in memory only** (notes vanish when Expo Go closes). The web build uses [`open-database.web.ts`](../../apps/mobile/src/shared/sync/open-database.web.ts).
- [`backend-connector.ts`](../../apps/mobile/src/shared/sync/backend-connector.ts) fetches credentials from `/v1/sync/token` and uploads each queued transaction to `/v1/sync/upload` in batches of at most 100. Rejected changes raise a notice ([`sync-notices.ts`](../../apps/mobile/src/shared/sync/sync-notices.ts)); any thrown error leaves the transaction queued for a later retry.
- Sync starts when someone is signed in and stops on sign-out, which also erases the local database ([`use-sync-connection.ts`](../../apps/mobile/src/shared/sync/use-sync-connection.ts)).
- Screens read with `useQuery` from `@powersync/react` (live queries) and write through feature repositories. Writes that change several rows (a note and its membership, a collection and its sub-collections) use one `writeTransaction`, uploaded as one batch.
- Auto-archive runs on the device after a sync completed in the current session ([`wait-for-next-sync.ts`](../../apps/mobile/src/shared/sync/wait-for-next-sync.ts)), so a note touched on another device is not archived from stale data.

## Web

The PowerSync Web SDK runs SQLite compiled to WebAssembly in a web worker. Verified 2026-10-14 (`@powersync/web` 2.4.2) in Edge: it works with the default storage and **needs no COOP or COEP headers**. The worker files are copied from the package into `apps/mobile/public/@powersync` by the app's `postinstall` script (git ignored) and must be served at `/@powersync/` next to the web build.

## Service

- `journeyapps/powersync-service` runs in [`infra/docker-compose.yml`](../../infra/docker-compose.yml) with [`infra/powersync/service.yaml`](../../infra/powersync/service.yaml).
- It replicates the tables in the `powersync` publication (created by an API migration; Postgres runs with `wal_level=logical`) and keeps its buckets in the `powersync_storage` database on the same server.
- Devices call `POST /v1/sync/token` for credentials. PowerSync verifies the token against `GET /v1/auth/jwks`.
- Rows arrive in SQLite format: UUIDs and timestamps as text (ISO 8601), booleans as 0 or 1, JSON as text. The row schemas in `packages/contracts` read exactly this format.
