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
- [x] Docs audit and review summary

## Acceptance criteria

| Criterion                                                                          | How it is verified                                                                                                                                                           | Result                                                                                     |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| A note created offline appears in Postgres after reconnecting                      | `pnpm e2e:web` step 2 and 3: captured with the network off, absent from Postgres, present after reconnecting                                                                 | Pass (web)                                                                                 |
| A note created on web appears on the phone                                         | `pnpm e2e:web` step 5 with a second browser as the other device                                                                                                              | Pass (web to web). Phone not run: no simulator here, and Expo Go keeps data in memory only |
| Killing the app mid-typing loses at most the last characters                       | `use-capture-note.test.tsx` (300 ms debounce, save on background, save on leaving the screen) and `pnpm e2e:web` step 6 (tab closed without unload handlers, draft restored) | Pass                                                                                       |
| Uploading a row owned by another user is rejected with `FORBIDDEN` and not applied | `sync-upload.integration.test.ts` (PUT, PATCH and DELETE on someone else's note)                                                                                             | Pass                                                                                       |
| An invalid row is dropped with a notice and the queue continues                    | API: `sync-upload.integration.test.ts` (invalid row rejected, next row applied). App: `backend-connector.test.ts` (rejection reported, transaction completed)                | Pass                                                                                       |
| The trash purge job removes items older than 30 days (injected clock)              | `trash.integration.test.ts` (31 days removed, 29 kept) and `start-app.integration.test.ts` (job scheduled on startup)                                                        | Pass                                                                                       |
| The Maestro "create note" flow passes                                              | `apps/mobile/.maestro/create-note.yaml`                                                                                                                                      | **Written, not run** (no iOS simulator or Android emulator here)                           |

## Progress log

- **2026-10-14**: Phase started after Phase 1 approval. Checked the current PowerSync docs and the official self-host demo: `journeyapps/powersync-service`, Postgres bucket storage (no MongoDB needed), Sync Streams (`edition: 3`), JWKS client auth with EdDSA support. In Expo Go PowerSync only runs on an in-memory alpha adapter, so persistence must be tested on web or a development build.
- **2026-10-14**: The Inbox is every note with no live collection membership, so a note captured offline before the first sync still lands in the Inbox (notes and collections rule 2).
- **2026-10-14**: PowerSync 1.27.0 runs in docker compose with Postgres bucket storage (ADR 0027). Verified end to end: a user's sync stream carries their 6 system collections and none of another user's rows. The existing local volume upgraded without a wipe thanks to the idempotent `postgres-setup` step.
- **2026-10-14**: Device database on PowerSync 2.x SDKs. The current API passes a custom adapter as `factory`, not `database`. No polyfills needed (live queries use callbacks). Web verified in a browser: a new user's device downloaded their 6 system collections; no COOP or COEP headers needed. Stopped the maintainer's hung Expo server (with permission) because it locked `node_modules` files and broke `pnpm add` on Windows.
- **2026-10-14**: Capture, Inbox and Trash verified end to end on web against the docker stack: a note captured offline stays on the device with "1 change waiting", is absent from Postgres, and arrives after reconnecting; trash and restore sync both ways. Found and fixed: leaving the capture screen inside the 300 ms debounce dropped the last words; the offline label never showed because PowerSync reports "connecting" while retrying.

## Review summary

### What was built

- **Server:** `collections`, `notes` and `note_collections` tables; the six system collections created on sign-up; PowerSync in docker compose with Postgres bucket storage and one per-user sync stream; `POST /v1/sync/token` and `GET /v1/auth/jwks`; `POST /v1/sync/upload` with per-change results; a daily pg-boss job that purges Trash after 30 days.
- **App:** a local SQLite database synced by PowerSync (OP-SQLite on builds, in memory on Expo Go, WebAssembly on web); the capture screen with an autosaved draft; Random stuff (the Inbox); Trash with restore; an offline and pending indicator; a sign-out warning when changes would be lost.
- **Shared:** row schemas in `contracts` used by the device before writing and by the API on upload; the first rules in `core` (system collections, Trash cutoff).
- **Tests:** API 73, app 45, contracts 19, core 5, ui 74, repository rules 16, plus `pnpm e2e:web` (8 steps against the real stack).

### How to try it

```sh
docker compose -f infra/docker-compose.yml up -d --build
pnpm --filter @echodump/mobile web     # http://localhost:8081
pnpm e2e:web                           # with the dev server running
```

### Deviations from the plan

- **Inbox as "no collection":** a note with no live membership is in the Inbox, so capture works before the first sync (notes and collections rule 2, refined).
- **Sync token separate from the access token** (audience `powersync`), and PowerSync bucket storage in Postgres instead of MongoDB ([ADR 0027](../adr/0027-powersync-self-hosted-with-postgres-storage.md)).
- **Upload answers per change** instead of failing the batch, so one bad change never blocks the queue.
- **Offline behavior rule 3** (each action declaring `none`, `queue` or `online`) is not implemented yet: every note action works offline and only sign-in and sign-up need the network, so no screen mixes both.
- **Web end-to-end test with playwright-core** added next to the Maestro flow, because it can run on this machine.

### Found and fixed during the phase

- The Trash purge job was never scheduled in a real deployment (jobs started before module init). Caught by checking the running container; now covered by `start-app.integration.test.ts`.
- Leaving the capture screen within 300 ms of typing dropped the last words.
- The offline label never appeared because PowerSync reports "connecting" while retrying.
- The dash check crashed on files deleted but not yet committed.

### Not verified on this machine

- iOS and Android: native persistence (OP-SQLite) and the Maestro flow. Expo Go runs the app but keeps notes in memory only.

### Open questions for the maintainer

1. To test on your iPhone with real persistence we need a development build. Options: an EAS cloud build (installing on an iPhone requires an Apple Developer account, 99 USD per year), or testing native on an Android phone or emulator first. Which do you prefer?
2. Signing out erases the device's data, including changes not synced yet (the account section warns with the count). Keep this, or block sign-out until everything is synced?
3. Moving a note to Trash is one tap with no undo toast. Add an "Undo" for a few seconds?

### Approval

Approved by the maintainer on 2026-10-15 by asking to start Phase 3 before testing on the phone; Phases 2 and 3 will be tested together. The open questions above stay open and the current behavior is kept until they are answered.
