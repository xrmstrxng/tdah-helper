# Roadmap

Delivery happens phase by phase. Each phase has its own file in [docs/plan](../plan/) with tasks and acceptance criteria. A phase starts only after the maintainer approves the previous one.

| Phase                                                                      | Goal                                                                                | Status    |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------- |
| [0. Foundation](../plan/phase-0-foundation.md)                             | A repository where everything runs, with complete documentation and the base theme  | Done      |
| [1. Auth and security](../plan/phase-1-auth-and-security.md)               | Sign up, sign in and stay signed in; every route protected by default               | Done      |
| [2. Notes and sync](../plan/phase-2-notes-and-sync.md)                     | Capture a note in seconds, online or offline, and see it synced                     | Done      |
| [3. Organization](../plan/phase-3-organization.md)                         | Collections, people, tags, links and search                                         | Done      |
| [4. Scheduling](../plan/phase-4-scheduling.md)                             | Commitments, repetition, reminders and Today                                        | In review |
| [4b. Rebrand and redesign](../plan/phase-4b-rebrand-and-redesign.md)       | rec.to identity, tabs, Home stream, capture sheet, Echoes, Spaces, mood, auto lists | Done      |
| [5. Priority and preferences](../plan/phase-5-priority-and-preferences.md) | What matters stands out; the user controls notifications and appearance             | Done      |
| [6. Themes and motion](../plan/phase-6-themes-and-motion.md)               | Motion, haptics, reduce motion, high contrast and readable font                     | Done      |
| [7. MVP extras](../plan/phase-7-mvp-extras.md)                             | Attachments, export and import, biometric lock, comfort mode, resurfacing           | In review |

Version **1.0.0** is released only when the maintainer declares the MVP stable, after the Phase 7 review ([ADR 0022](../adr/0022-release-please-semver-from-commits.md)).

## After the MVP (separate planning)

Google sign-in · AI screenshot capture (bills and events, bring your own key, confirmation card) · routines · daily summary · spaced resurfacing · share capture · widget · semantic search · observability stack (metrics, tracing, crash reporting) · admin role · Postgres row level security · LGPD tooling · store publishing.

"Rating 1 to 5" left this list on 2026-11-25: the maintainer asked for it during the Phase 7 review (notes and collections rule 45).

### Idea kept for later: capture from anywhere

Raised by the maintainer on 2026-10-16, inspired by an Obsidian setup: a quick note that opens from anywhere on the phone, to type or record a voice note that is transcribed.

- **Already possible once a development build is installed:** `recto://notes/new` opens the capture screen (keyboard up, draft autosaved). On iPhone, a Shortcuts "Open URL" action bound to Settings > Accessibility > Touch > Back Tap opens it with a double tap on the back of the phone. The keyboard's dictation covers speaking instead of typing. Expo Go does not open `recto://` links.
- **To build after the MVP:** a home screen widget and a lock screen or Control Center button that open capture (native extension, development build only); recording audio inside the app with transcription moved into Phase 7 (decided by the maintainer on 2026-11-23, [ADR 0033](../adr/0033-voice-capture-transcribed-on-the-server.md)); Android equivalents (widget, quick settings tile).
