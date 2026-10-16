# Phase 3: Organization

## Goal

Collections, people, tags, links and search.

## In scope

- Sub-collections (max depth 3, no cycles, rules in `core`).
- Multi-collection membership.
- Default collections: Ideas with status, Shopping checklist with Grocery and Online, Art without rating.
- Person model and field suggestions (invite card, one question at a time, skip, only filled fields shown, editable).
- Sections.
- Tags (created inline, filter in Browse, People).
- Inline shortcuts (`#`, `@`, `[[`).
- Note links and backlinks; a mention of a known person shows on the person page.
- One-tap suggestions after save.
- Automatic views.
- Fuzzy search offline (in `core`, [ADR 0028](../adr/0028-offline-search-in-core-instead-of-fts5.md)) and the server search config.
- Pinned collections.
- Auto-archive (`last_touched_at`).
- Optional 5-note review.

## Out of scope

Events and reminders, priority escalation, attachments, user-defined models.

## Tasks

- [x] Rules in `core`: collection tree, inline shortcuts and links, person mention suggestions, fuzzy search, auto-archive
- [x] Server: tags, collection tags, note links and field suggestions tables; upload rules (cycle, depth, protected system collections, self link, tag names); sync streams; server search column
- [x] App: local schema, note screen (edit, collections, links and backlinks), multi-collection membership
- [x] Collections: list, sub-collections, create, rename, move, delete, pin; default collection models (Ideas status, Shopping checklist, Art)
- [x] People: list, create, person page with sections and mentioning notes, field suggestion invite card, tags and tag filter
- [x] Capture: inline shortcuts (`#`, `@`, `[[`) and one-tap suggestions after save
- [x] Automatic views and offline search
- [x] Auto-archive and the optional review of 5 notes
- [x] Docs audit, browser end-to-end test and review summary

## Acceptance criteria

- `core` tests for tree rules, link extraction and suggestions.
- Moving a collection into its own descendant fails with `COLLECTION_CYCLE`.
- Depth 4 fails with `COLLECTION_DEPTH_EXCEEDED`.
- Deleting the Inbox fails with `SYSTEM_COLLECTION_PROTECTED`.
- A note in two collections edited once shows the change in both.
- Search finds "aniversário" when typing "aniversario", and with one typo.
- A note untouched for 30 days (injected clock) leaves the Inbox but is found by search.

## Progress log

- **2026-10-15**: Phase started. The maintainer asked to start before testing Phase 2 on the phone and to test both phases together later. Phase 2's open questions stay open; current behavior is kept until answered.
- **2026-10-15**: Rules in `core` (tree, shortcuts, mentions, fuzzy search, auto-archive) and the server side (tables, upload rules, streams, server search) done.
- **2026-10-15**: Duplicate pair rows rejected without retry on the API and reused on the device. Note screen with collections, links and backlinks.
- **2026-10-15**: Collections, default models (Ideas, Shopping, Art), people with field suggestions and sections, tags and tag filters, shortcuts with one-tap suggestions.
- **2026-10-16**: Search and automatic views, auto-archive and the 5-note review. Browser test extended with 7 Phase 3 steps; it found the refresh rate limit problem, fixed in the API.

## Review summary

### What was built

- **Server:** `tags`, `collection_tags`, `note_links` and `field_suggestions` tables (10 default person suggestions seeded), all synced; upload rules for collection cycles and depth, protected system collections, self links, tag names ignoring accents, read-only app defaults and duplicate pairs; a second sync stream for app defaults; server search (`simple` config, `unaccent`, trigrams); the Trash purge also covers collections and tags.
- **App:** a note screen (edit in place, collections as chips, links and backlinks); collections (tree, sub-collections, create, rename, move, pin, delete and restore with their sub-collections); Ideas statuses, Shopping checklists and Art type and status, one tap each; people (create with a name, details only when filled, the one-question invite card with skip and "don't ask again", custom details, sections); tags created inline and used as filters in People and Collections; `#`, `@` and `[[ ]]` shortcuts on capture and one-tap suggestions after saving; offline search; This week, About people, Lists and Links views; auto-archive and the optional 5-note review.
- **Shared:** `core` rules for the collection tree, note kinds, shortcuts, mentions, field suggestions, date fields, fuzzy search, views and the review size; `contracts` schemas for the new tables and the kind fields.
- **Tests:** API 85, app 88, contracts 19, core 55, ui 74, plus `pnpm e2e:web`: 8 Phase 2 steps and 7 Phase 3 steps against the real stack, passing back to back.

### Acceptance criteria

| Criterion                                                                             | Result                                                                    | Where                                                                                  |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `core` tests for tree rules, link extraction and suggestions                          | Pass                                                                      | `packages/core/src/collections`, `capture`, `people`                                   |
| Moving a collection into its own descendant fails with `COLLECTION_CYCLE`             | Pass, on the device and on the API                                        | `collections/repository.test.ts`, `organization-upload.integration.test.ts`            |
| Depth 4 fails with `COLLECTION_DEPTH_EXCEEDED`                                        | Pass, on the device and on the API                                        | same                                                                                   |
| Deleting the Inbox fails with `SYSTEM_COLLECTION_PROTECTED`                           | Pass (DELETE and a PATCH setting `deleted_at`); the app does not offer it | `organization-upload.integration.test.ts`                                              |
| A note in two collections edited once shows the change in both                        | Pass                                                                      | e2e step "the note shows the same edit in Ideias and in Livros"                        |
| Search finds "aniversário" from "aniversario", and with one typo                      | Pass, offline on the device and on the server                             | e2e search step, `search-documents.test.ts`, `fuzzy.test.ts`                           |
| A note untouched for 30 days (injected clock) leaves the Inbox but is found by search | Pass                                                                      | `archive-untouched-notes.test.ts` (injected clock), e2e step (note aged on the server) |

### How to try it

```sh
docker compose -f infra/docker-compose.yml up -d --build
pnpm --filter @echodump/mobile web     # http://localhost:8081
pnpm e2e:web                           # with the dev server running
```

On a phone, `infra/.env` must point `POWERSYNC_PUBLIC_URL` at this computer's current address: it still says `192.168.15.4`, and the computer is now on `192.168.1.159`.

### Deviations from the plan

- **Offline search is a pure function in `core`, not SQLite FTS5** ([ADR 0028](../adr/0028-offline-search-in-core-instead-of-fts5.md)): FTS5 does not tolerate typos and is not available the same way on all three SQLite builds.
- **The review uses buttons** (archive, keep, plus the note's collection and link controls) instead of swipes, as planned; auto-archive rule 9 now says so.
- **Decisions the domain left open,** recorded as new rules: Art status values are want, doing, done; This week is the last 7 days; Links are notes with a web address; deleting a collection takes its sub-collections to Trash with it; shortcuts apply only when capturing (notes and collections rules 28 to 41, people and tags rules 19 to 23, auto-archive rules 10 and 11).
- **Not built in this phase:** manual ordering of collections (rule 11), editing a tag's color or emoji, the shopping item's link, price and status (only the checkbox), and suggestions in context (rule 10, which needs Phase 4 reminders).

### Found and fixed during the phase

- Two devices adding the same note to the same collection would have produced a 500 on upload and blocked that device's queue forever. Pairs are now reused on the device and a duplicate is rejected without retry.
- Session refresh shared the 10 per minute limit meant for password guessing. Every app start refreshes, so people behind one IP (a household, an office) could lose sync. Refresh and sign-out are no longer limited; sign-in and sign-up still are (security doc updated).
- Auto-archive could have used stale data on a reopened app (`waitForFirstSync` resolves at once after the first session); it now waits for a sync from the current session.

### Not verified on this machine

- iOS and Android (no simulator; Expo Go keeps data in memory only). The Maestro flow was not extended.

### Open questions for the maintainer

1. Art status: is "want, in progress, finished" right, or do you want different steps (for example "to watch" and "watched" only)?
2. Should deleting a collection really take its sub-collections to Trash, or should they move up a level instead?
3. Phase 2's questions are still open: a development build for iPhone (EAS plus an Apple Developer account) or Android first; sign-out with unsynced changes; an undo after moving a note to Trash.

### Approval

Approved by the maintainer on 2026-10-16 by asking to move on to the next phase. The open questions above stay open and the current behavior is kept until they are answered. The same day the maintainer asked to keep "capture from anywhere" (widget, back tap, voice) as an idea for after the MVP; it is recorded in the [roadmap](../product/roadmap.md).
