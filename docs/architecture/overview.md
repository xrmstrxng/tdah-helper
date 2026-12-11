# Architecture overview

rec.to is a **modular monolith with a functional core and an imperative shell** ([ADR 0012](../adr/0012-architecture-style.md)). Not full Clean Architecture, not microservices, no serverless.

```mermaid
flowchart LR
  subgraph Device["Device (iOS, Android, web)"]
    UI["apps/mobile<br/>screens, hooks"] --> LocalDB[("SQLite<br/>+ PowerSync")]
    UI --> Core1["packages/core<br/>pure rules"]
    UI --> DS["packages/ui<br/>design system"]
  end
  subgraph Server
    API["apps/api<br/>NestJS modules"] --> Core2["packages/core"]
    API --> PG[("PostgreSQL")]
    API --> S3[("S3 compatible<br/>storage")]
    PS["PowerSync service"] --> PG
  end
  LocalDB <-->|"sync stream (download)"| PS
  LocalDB -->|"/v1/sync/upload"| API
  Core1 --> Contracts["packages/contracts<br/>Zod schemas, error catalog"]
  Core2 --> Contracts
```

PowerSync streams rows to devices and the API receives uploads (see [sync](sync.md)).

## Packages and dependency rule

Dependencies point inward. dependency-cruiser enforces it in `pnpm lint` ([`.dependency-cruiser.cjs`](../../.dependency-cruiser.cjs)); [`scripts/dependency-rules.test.mjs`](../../scripts/dependency-rules.test.mjs) proves a violation fails.

| Package              | Holds                                                                        | May import                |
| -------------------- | ---------------------------------------------------------------------------- | ------------------------- |
| `packages/contracts` | Zod schemas, types, error catalog, `AppError`, Problem Details               | nothing internal          |
| `packages/core`      | Pure business rules. No DB, network, React, Expo, NestJS, Drizzle, PowerSync | `contracts`               |
| `packages/ui`        | Design system: theme tokens, fonts, atoms, molecules. Knows no rec.to rule   | React Native only         |
| `apps/api`           | NestJS modules (shell)                                                       | `contracts`, `core`       |
| `apps/mobile`        | Expo app (shell)                                                             | `contracts`, `core`, `ui` |

Other enforced rules: a mobile feature never imports another feature; an API module never imports another module's repository or controller (only its exported service); no circular imports.

## Functional core

- Pure functions only. **"Now" and the timezone are parameters** (`schedule(event, { now, timezone })`), never `new Date()` inside.
- Called **both on the device before writing and on the API when receiving uploads**, because writes happen first in the device's SQLite. This is why there are no rich entities: invariants live in `core` functions.
- Tests sit next to the code and cite domain rules ("scheduling rule 7").
- Subpath exports (`@recto/core/recurrence`) and minimal dependencies.

Planned layout (folders are created only when a phase needs them):

```
packages/core/src/
  scheduling/  local-time.ts (Intl timezones), recurrence-rule.ts, occurrences.ts, occurrence-status.ts
  reminders/   reminder-times.ts, notification-plan.ts (rolling window)
  priority/    escalate.ts, highlight.ts
  capture/     shortcuts.ts (#, @, [[ ]]), mentions.ts, parse-date.ts (sexta 15h, friday 3pm)
  people/      field-suggestions.ts, date-field.ts, field-events.ts (birthdays)
  collections/ tree.ts (placement: cycle and depth), note-kind.ts, system-collections.ts
  search/      fuzzy.ts (offline search, ADR 0028)
  views/       automatic-views.ts, today.ts (Today and the countdown)
  archive/     auto-archive.ts
  trash/       purge.ts
  export/      markdown-format.ts, markdown-export.ts, markdown-import.ts (ADR 0035)
  comfort/     day-order.ts (the hard day cards' daily order)
  shared/      text.ts (accent and case folding), dates.ts
  index.ts     public API only
```

## API shell

```
apps/api/src/
  modules/<module>/
    <module>.controller.ts   HTTP only: validate with Zod, call the service
    <module>.service.ts      orchestrates: load, call core, persist
    <module>.repository.ts   Drizzle queries, always filtered by user_id
    <module>.module.ts
    <module>.service.test.ts
  shared/  auth/ config/ db/ errors/ jobs/ logging/ storage/ sync/ validation/
  openapi/ OpenAPI document built from the contracts schemas
```

Modules are lightweight bounded contexts: each owns its tables; other modules go through its exported service. Planned modules: auth, notes, collections, tags, scheduling, attachments, preferences, mood, sync, health. Today `health`, `auth` (sign-up, sign-in, refresh, sign-out, `/v1/me`, the global access token guard), `collections` (with field suggestions), `notes` (with links), `tags`, `scheduling` (events, occurrences, reminders), `sync` (token and upload; each table's handler is wired in `sync.module.ts`) `trash` (the daily purge job, which runs every module's purger), `attachments` (presigned upload and download URLs, the file purge) and `transcription` (voice capture through the Whisper service, ADR 0036) exist.

## App shell

```
apps/mobile/
  app/                 Expo Router routes (pages): compose components, call hooks
  src/features/<name>/ components/, hooks/, repository.ts
  src/shared/          layouts, theme glue, sync client, platform adapters, collection names
  src/i18n/            i18next setup and locale files
```

- Features today: `auth`, `stream` (Home: the header with search, the dump bar and the calm stream), `browse`, `notes` (capture, note screen, lists, the inbox with search, filters and order, views, review), `collections`, `people`, `tags`, `scheduling` (date chips, repetition, occurrences, reminders, the agenda, the notification scheduler), `preferences` (the Profile screen), `mood` (the picker and the calendar), `attachments` (picker, upload queue, display, offline downloads), `voice` (record and transcribe), `your-data` (Markdown export and import) and `comfort` (the hard day cards). "Remember this?" lives in `notes` (the Home card and its hook); its pool query and the planner of its notifications live in `src/shared/resurfacing`, because both `scheduling` and `notes` need them. `src/shared/motion` holds reduce motion, reveals, haptics and the save echo; `src/shared/attachments` the kept files and download URLs; `src/shared/lock` the biometric lock. A page that needs two features is composed in its route (a person page is a collection header, person fields, tags and notes).
- **Hooks are the view model.** Components render; hooks load data (live queries), call `core`, expose actions.
- Screens never touch the database directly.
- Rule for `packages/ui`: does it know any rec.to rule? No: `packages/ui`. Yes: the feature.

Details in [ADR 0013](../adr/0013-frontend-structure.md).

## Ports and adapters

Only where two real implementations exist: storage (native vs web SQLite), notifications, file storage, platform APIs. No repository interface per table, no use-case class per action, no domain entity plus mapper layer. If one service grows too complex, extract use cases for that module only.

## DDD, light

- Ubiquitous language: [glossary](../domain/glossary.md).
- Value objects as Zod schemas or branded types (`Priority`, `RecurrenceRule`, `ReminderOffset`, `Locale`).
- Aggregates as a thinking tool only (Event, Occurrences and Reminders change together).
- No domain events for now; pg-boss covers async work.

## Stack

| Layer       | Choice                                                                                              | ADR                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| App         | Expo SDK 57 with Expo Router, TypeScript, iOS, Android, web; development builds (`expo-dev-client`) | [0002](../adr/0002-expo-react-native.md)                                                                 |
| Device data | SQLite + PowerSync (OP-SQLite on native, WebAssembly on web)                                        | [0006](../adr/0006-local-first-sqlite-powersync.md)                                                      |
| Backend     | NestJS 12 modular monolith (ESM)                                                                    | [0004](../adr/0004-nestjs-modular-monolith-no-serverless.md)                                             |
| Database    | PostgreSQL 18 with JSONB                                                                            | [0005](../adr/0005-postgres-with-jsonb.md)                                                               |
| Jobs        | pg-boss inside the API process (Trash purge)                                                        | [0007](../adr/0007-pg-boss-for-jobs.md)                                                                  |
| Files       | S3 compatible storage: SeaweedFS locally, R2 or S3 in production                                    | [0008](../adr/0008-s3-compatible-storage.md), [0024](../adr/0024-seaweedfs-for-local-object-storage.md)  |
| Monorepo    | pnpm workspaces + Turborepo                                                                         | [0001](../adr/0001-monorepo.md)                                                                          |
| Validation  | Zod 4, shared                                                                                       | [0003](../adr/0003-typescript-end-to-end.md)                                                             |
| UI state    | Zustand for UI-only state (when needed)                                                             | [0013](../adr/0013-frontend-structure.md)                                                                |
| Dates       | `rrule`, `chrono-node` (en, pt), `date-fns` + `date-fns-tz` (Phase 4)                               |                                                                                                          |
| API docs    | OpenAPI 3.1 from Zod via zod-to-openapi, Scalar at `/docs`                                          | [0018](../adr/0018-sync-based-api-surface-openapi.md), [0025](../adr/0025-openapi-without-nestjs-zod.md) |
