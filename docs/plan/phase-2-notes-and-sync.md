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

- [ ] Tables and migrations for collections, notes and note_collections
- [ ] System collections seeded on sign up
- [ ] PowerSync service and per-user sync rules
- [ ] `/v1/sync/token`
- [ ] `/v1/sync/upload` with validation, ownership and error handling
- [ ] Device schema, PowerSync client and live queries (native and web)
- [ ] Create note screen
- [ ] Draft autosave
- [ ] Inbox list
- [ ] Trash and the pg-boss purge job
- [ ] Offline indicator and pending counter
- [ ] Maestro create note flow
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

_No entries yet._

## Review summary

_Filled at the end of the phase._
