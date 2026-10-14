# Roadmap

Delivery happens phase by phase. Each phase has its own file in [docs/plan](../plan/) with tasks and acceptance criteria. A phase starts only after the maintainer approves the previous one.

| Phase                                                                      | Goal                                                                               | Status      |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------- |
| [0. Foundation](../plan/phase-0-foundation.md)                             | A repository where everything runs, with complete documentation and the base theme | Done        |
| [1. Auth and security](../plan/phase-1-auth-and-security.md)               | Sign up, sign in and stay signed in; every route protected by default              | Done        |
| [2. Notes and sync](../plan/phase-2-notes-and-sync.md)                     | Capture a note in seconds, online or offline, and see it synced                    | In progress |
| [3. Organization](../plan/phase-3-organization.md)                         | Collections, people, tags, links and search                                        | Not started |
| [4. Scheduling](../plan/phase-4-scheduling.md)                             | Commitments, repetition, reminders and Today                                       | Not started |
| [5. Priority and preferences](../plan/phase-5-priority-and-preferences.md) | What matters stands out; the user controls notifications and appearance            | Not started |
| [6. Themes and motion](../plan/phase-6-themes-and-motion.md)               | The app looks and feels like EchoDump                                              | Not started |
| [7. MVP extras](../plan/phase-7-mvp-extras.md)                             | Attachments, export and import, biometric lock, mood, comfort mode, resurfacing    | Not started |

Version **1.0.0** is released only when the maintainer declares the MVP stable, after the Phase 7 review ([ADR 0022](../adr/0022-release-please-semver-from-commits.md)).

## After the MVP (separate planning)

Google sign-in · AI screenshot capture (bills and events, bring your own key, confirmation card) · rating 1 to 5 · routines · daily summary · spaced resurfacing · voice and share capture · widget · semantic search · observability stack (metrics, tracing, crash reporting) · admin role · Postgres row level security · LGPD tooling · store publishing.
