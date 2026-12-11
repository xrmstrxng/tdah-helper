# Architecture decision records

Format: Context, Options considered, Decision, Consequences ([template](0000-template.md)). Accepted decisions are never edited; a changed decision gets a new ADR that supersedes the old one.

| ADR                                                                | Decision                                                                                    |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| [0001](0001-monorepo.md)                                           | Monorepo with pnpm workspaces and Turborepo                                                 |
| [0002](0002-expo-react-native.md)                                  | Expo and React Native for iOS, Android and web                                              |
| [0003](0003-typescript-end-to-end.md)                              | TypeScript end to end with shared Zod schemas                                               |
| [0004](0004-nestjs-modular-monolith-no-serverless.md)              | NestJS modular monolith, no serverless                                                      |
| [0005](0005-postgres-with-jsonb.md)                                | PostgreSQL with JSONB                                                                       |
| [0006](0006-local-first-sqlite-powersync.md)                       | Local-first with SQLite and PowerSync                                                       |
| [0007](0007-pg-boss-for-jobs.md)                                   | pg-boss for background jobs                                                                 |
| [0008](0008-s3-compatible-storage.md)                              | S3 compatible object storage with presigned uploads                                         |
| [0009](0009-notes-and-collections-model.md)                        | Everything is a note or a collection                                                        |
| [0010](0010-english-codebase-and-i18n-ui.md)                       | English codebase, internationalized UI                                                      |
| [0011](0011-error-catalog-rfc9457.md)                              | Error catalog and RFC 9457 Problem Details                                                  |
| [0012](0012-architecture-style.md)                                 | Functional core, imperative shell, DDD light                                                |
| [0013](0013-frontend-structure.md)                                 | Frontend: feature folders, hooks and a small design system                                  |
| [0014](0014-code-quality-rules.md)                                 | Code quality rules                                                                          |
| [0015](0015-themes-typography-motion.md)                           | Four themes with typography, textures and motion                                            |
| [0016](0016-auth-email-first-ownership-model.md)                   | Email and password first, ownership as authorization                                        |
| [0017](0017-minimal-observability.md)                              | Minimal observability for now                                                               |
| [0018](0018-sync-based-api-surface-openapi.md)                     | Sync-based API surface with generated OpenAPI                                               |
| [0019](0019-search-config-simple-unaccent-trgm.md)                 | Search: simple config with unaccent and trigrams                                            |
| [0020](0020-day-one-exceptions-to-yagni.md)                        | Day-one exceptions to YAGNI                                                                 |
| [0021](0021-license-agpl-3.0.md)                                   | License: AGPL-3.0                                                                           |
| [0022](0022-release-please-semver-from-commits.md)                 | Versions and changelog from commits with release-please                                     |
| [0023](0023-project-urls-before-a-domain.md)                       | Project URLs before a domain exists                                                         |
| [0024](0024-seaweedfs-for-local-object-storage.md)                 | SeaweedFS instead of MinIO for local object storage                                         |
| [0025](0025-openapi-without-nestjs-zod.md)                         | OpenAPI with zod-to-openapi, served by Scalar                                               |
| [0026](0026-better-auth-sessions-and-short-lived-jwt.md)           | Better Auth sessions with short-lived JWTs instead of rotating refresh tokens               |
| [0027](0027-powersync-self-hosted-with-postgres-storage.md)        | PowerSync self-hosted with Postgres bucket storage, Sync Streams and a dedicated sync token |
| [0028](0028-offline-search-in-core-instead-of-fts5.md)             | Offline search as a pure function in core instead of SQLite FTS5                            |
| [0029](0029-own-recurrence-and-date-parsing-in-core.md)            | Recurrence, date parsing and timezones written in core, without libraries                   |
| [0030](0030-local-notifications-with-expo-notifications.md)        | Local notifications with expo-notifications, planned in core                                |
| [0031](0031-single-recto-theme.md)                                 | One theme for rec.to, light and dark                                                        |
| [0032](0032-product-name-recto-and-home.md)                        | Product name rec.to and a fuller Home                                                       |
| [0033](0033-voice-capture-transcribed-on-the-server.md)            | Voice capture recorded in the app and transcribed on the server                             |
| [0034](0034-motion-with-reanimated-and-a-high-contrast-palette.md) | Motion with Reanimated alone and high contrast as a second palette                          |
| [0035](0035-markdown-export-as-an-obsidian-vault.md)               | Markdown export laid out as an Obsidian vault                                               |
| [0036](0036-voice-recordings-are-not-kept.md)                      | Voice recordings are transcribed and not kept                                               |
| [0037](0037-home-without-greeting-and-a-navy-accent.md)            | Home without a greeting, and a navy accent instead of wine                                  |
| [0038](0038-home-is-the-agenda-recaps-the-stream.md)               | Home is the agenda, Recaps the stream with search                                           |
| [0039](0039-home-header-with-search-and-todays-recaps.md)          | A Home header with search, today's recaps on Home, all recaps on the Recaps tab             |
| [0040](0040-recaps-is-the-inbox-of-every-note.md)                  | Recaps is the inbox of every note, with search, filters and an order                        |
