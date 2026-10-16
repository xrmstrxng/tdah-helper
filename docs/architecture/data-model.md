# Data model

PostgreSQL on the server (Drizzle ORM), SQLite on the device (PowerSync). Each table is created in the phase that needs it. This file describes the target model; the Phase column says when each table lands.

## Migrations

- Schema files live in [`apps/api/src/shared/db/schema/`](../../apps/api/src/shared/db/schema/). After a change, run `pnpm --filter @echodump/api db:generate` and commit the SQL file it writes to `apps/api/drizzle/`.
- The API applies pending migrations on boot, so a self-hosted instance upgrades by restarting. Only one API instance should start at a time during an upgrade.
- Generated migrations are reviewed like code; hand edits are allowed for data migrations.
- Every table devices sync is added to the `powersync` publication (logical replication) in the migration that creates it; see `0002_create_powersync_publication.sql`.
- Synced columns come from `syncedColumns()` in `schema/synced-columns.ts`. Timestamps are written by the device, so offline edits keep their real time.

## Conventions

1. **UUID v7 IDs generated on the client**, so rows exist offline before the server sees them.
2. Every synced table has `id`, `user_id`, `created_at`, `updated_at`, `deleted_at`. Soft delete is both the Trash and the sync tombstone. PowerSync needs an `id` column, so join tables have their own `id` too.
3. Model, kind and status values are `text` validated by Zod in `contracts`, not `pgEnum`, so new values need no migration. Flexible per-model data lives in `fields jsonb`.
4. System collections and field suggestions store **keys** (`system_key = 'inbox'`, `key = 'favorite_color'`), never translated names. The app translates. A user-renamed collection stores the user's name.
5. Schema files are split by domain: `db/schema/{users,collections,notes,scheduling,attachments,preferences,mood}.ts` plus `index.ts`.
6. Every query filters by `user_id` (see [security](security.md)).

## Tables

"Synced columns" means `id, user_id, created_at, updated_at, deleted_at`.

| Table                   | Phase               | Columns                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`                 | 1 (done)            | id (UUID v7), email (unique), name, timezone (default `America/Sao_Paulo`), locale (default `en`), created_at, updated_at, plus `email_verified` and `image` required by Better Auth. Auth tables: `auth_sessions`, `auth_accounts` (password hash), `auth_verifications`, `auth_jwks`, owned by the auth module ([ADR 0026](../adr/0026-better-auth-sessions-and-short-lived-jwt.md)). |
| `collections`           | 2 (done)            | synced columns, parent_id, system_key (unique per user when not null), model (`notes`, `checklist`, `person`), name, emoji, color (palette key), fields jsonb (person data), default_priority, sort_order, pinned, comfort, resurfacing, offline_attachments, locked                                                                                                                    |
| `notes`                 | 2 (done)            | synced columns, kind (`note`, `shopping_item`, `idea`, `artwork`), title (nullable), content, fields jsonb, priority (`high`, `normal`, `low`, default `normal`), sort_order, locked, archived_at, last_touched_at; server-only generated `search` tsvector (Phase 3) over title, content and fields                                                                                    |
| `note_collections`      | 2 (done)            | synced columns, note_id, collection_id (unique pair)                                                                                                                                                                                                                                                                                                                                    |
| `tags`                  | 3 (done)            | synced columns, name (unique per user among non-deleted, ignoring case and accents: checked by the API, `TAG_NAME_TAKEN`), color, emoji                                                                                                                                                                                                                                                 |
| `collection_tags`       | 3 (done)            | synced columns, collection_id, tag_id (unique pair)                                                                                                                                                                                                                                                                                                                                     |
| `note_links`            | 3 (done)            | synced columns, from_note_id, to_note_id (unique pair, no self link)                                                                                                                                                                                                                                                                                                                    |
| `field_suggestions`     | 3 (done)            | synced columns, user_id (null for app defaults, seeded by migration `0004`), model, key, label_key (translation key of a default), label (the text of a suggestion the user typed), type (`text`, `date`, `list`, `number`), group, sort_order, active, creates_event                                                                                                                   |
| `events`                | 4 (done)            | synced columns, note_id (nullable), collection_id (nullable, person birthday), source_field, source (`note`, `person_field`), title, starts_at, all_day, rrule, location, travel_minutes, nag_until_done, done_at (non-repeating only)                                                                                                                                                  |
| `event_occurrences`     | 4 (done)            | synced columns, event_id, occurs_on, done_at, snoozed_until, skipped (unique event_id + occurs_on). Rows exist only for marked, snoozed or skipped occurrences.                                                                                                                                                                                                                         |
| `reminders`             | 4 (done)            | synced columns, event_id, offset_minutes                                                                                                                                                                                                                                                                                                                                                |
| `user_preferences`      | 5                   | synced columns, appearance (`light`, `dark`, `auto`), theme (`minimal`, `ocean`, `editorial`, `red-wine`), accent, text_size, density, reduce_motion, high_contrast, readable_font, home_summary (false), auto_escalate (true), comfort_mode (false), auto_archive_days (30), quiet_start, quiet_end, quiet_allows_important, resurfacing_daily_limit, locale. Unique per user.         |
| `notification_settings` | 5                   | synced columns, type (`commitment`, `bill`, `birthday`, `resurfacing`), enabled, default_offsets jsonb, insistence (`once`, `until_done`), repeat_every_minutes, tone (`discreet`, `prominent`), time_of_day. Unique user + type.                                                                                                                                                       |
| `attachments`           | 7                   | synced columns, note_id, storage_key (null until uploaded), mime_type, size_bytes, width, height, status (`pending`, `uploaded`, `failed`)                                                                                                                                                                                                                                              |
| `mood_entries`          | 7                   | synced columns, day (unique per user), value 1 to 5, note                                                                                                                                                                                                                                                                                                                               |
| `devices`               | later (server only) | id, user_id, platform, push_token, last_seen_at                                                                                                                                                                                                                                                                                                                                         |

## Local-only data on the device

- `drafts` (PowerSync local-only table): the note being typed, see autosave in [mvp-scope](../product/mvp-scope.md).
- `pending_jobs`: local queue for attachment uploads.
- Secure store values: tokens, biometric settings.

## Search

Notes can be in any language, so the server uses the `simple` text search configuration with `unaccent` and `pg_trgm` (both extensions are created by [`infra/postgres/init`](../../infra/postgres/init/01-extensions.sql)): a generated `search` tsvector with a GIN index, and a trigram index for typos. See [ADR 0019](../adr/0019-search-config-simple-unaccent-trgm.md).

The device searches offline with `searchDocuments` from `packages/core`, in memory over every live note (archived ones included): accents and case are ignored and each word may have up to 2 typos depending on its length. See [ADR 0028](../adr/0028-offline-search-in-core-instead-of-fts5.md).

## Scheduling values

- `events.starts_at` is UTC. An all-day event starts at local midnight in the user's timezone; a repeating event keeps the first occurrence's local wall clock time (`listOccurrences` in `core`).
- `events.rrule` is RFC 5545 text limited to what the app offers (`parseRecurrenceRule` in `core`, [ADR 0029](../adr/0029-own-recurrence-and-date-parsing-in-core.md)).
- `event_occurrences.occurs_on` is the occurrence's local calendar day (`YYYY-MM-DD`), unique per event. A birthday event has `source = 'person_field'`, `collection_id` set to the person and `source_field` set to the field key.

## Values inside `fields`

- Notes, by kind: `idea` has `status` (`idea`, `want`, `doing`, `done`); `artwork` has `type` (`series`, `film`, `music`, `book`) and `status` (`want`, `doing`, `done`); `shopping_item` has `checked`. Schemas in `contracts` (`notes/note-fields.ts`); a missing or unknown value reads as the default.
- People: one entry per filled field, by suggestion `key`. Text is a string, a list is an array of strings, a number is a number and a date is ISO 8601 text: `YYYY-MM-DD`, or `--MM-DD` when the year is unknown (`parseDateInput` in `core`).
