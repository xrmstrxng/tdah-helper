# Phase 2: Notes and sync

## Goal

Capture a note in seconds, online or offline, and see it synced.

## In scope

- Tables: `collections`, `notes`, `note_collections`.
- System collections seeded per user (keys, translated in the UI).
- PowerSync service in docker compose; sync rules or streams per user (verify the current recommended mechanism).
- `POST /v1/sync/token` and `POST /v1/sync/upload` with validation through `contracts` and `core`, and retryable versus non-retryable handling.
- Device SQLite schema and live queries; PowerSync Web SDK verified for web (document required headers).
- Create note screen (optional title, content, Done).
- Draft autosave: 300 ms debounce, save on background, restore on reopen.
- Inbox list.
- Trash: soft delete and a 30-day purge job with pg-boss.
- Offline indicator and pending counter.
- Maestro flow for creating a note.

## Out of scope

Sub-collections, people, tags, links, search, events, attachments.

## Tasks

- [x] Shared row schemas, tables and migrations for collections, notes and note_collections, with the PowerSync publication
- [x] System collections created on sign-up (rules in `core`)
- [x] PowerSync service in docker compose with per-user sync streams
- [x] `/v1/sync/token` and a public JWKS route for PowerSync
- [x] `/v1/sync/upload` with validation, ownership and per-operation results
- [x] Trash purge job with pg-boss
- [x] Device database, PowerSync connector and live queries (native, Expo Go, web)
- [x] Create note screen with draft autosave
- [x] Inbox list and Trash
- [x] Offline indicator and pending counter
- [x] Maestro create note flow (written, not run: no simulator here) and a web end-to-end test (`pnpm e2e:web`, run)
- [ ] Docs audit and review summary

## Acceptance criteria

- A note created offline appears in Postgres after reconnecting.
- A note created on web appears on the phone.
- Killing the app mid-typing loses at most the last characters.
- Uploading a row owned by another user is rejected with `FORBIDDEN` and not applied.
- An invalid row is dropped with a notice and the queue continues.
- The trash purge job removes items older than 30 days (test with an injected clock).
- The Maestro "create note" flow passes.

## Progress log

- **2026-10-14**: Phase started after Phase 1 approval. Checked the current PowerSync docs and the official self-host demo: `journeyapps/powersync-service`, Postgres bucket storage (no MongoDB needed), Sync Streams (`edition: 3`), JWKS client auth with EdDSA support. In Expo Go PowerSync only runs on an in-memory alpha adapter, so persistence must be tested on web or a development build.
- **2026-10-14**: The Inbox is every note with no live collection membership, so a note captured offline before the first sync still lands in the Inbox (notes and collections rule 2).
- **2026-10-14**: PowerSync 1.27.0 runs in docker compose with Postgres bucket storage (ADR 0027). Verified end to end: a user's sync stream carries their 6 system collections and none of another user's rows. The existing local volume upgraded without a wipe thanks to the idempotent `postgres-setup` step.
- **2026-10-14**: Device database on PowerSync 2.x SDKs. The current API passes a custom adapter as `factory`, not `database`. No polyfills needed (live queries use callbacks). Web verified in a browser: a new user's device downloaded their 6 system collections; no COOP or COEP headers needed. Stopped the maintainer's hung Expo server (with permission) because it locked `node_modules` files and broke `pnpm add` on Windows.
- **2026-10-14**: Capture, Inbox and Trash verified end to end on web against the docker stack: a note captured offline stays on the device with "1 change waiting", is absent from Postgres, and arrives after reconnecting; trash and restore sync both ways. Found and fixed: leaving the capture screen inside the 300 ms debounce dropped the last words; the offline label never showed because PowerSync reports "connecting" while retrying.

## Review summary

_Filled at the end of the phase._
