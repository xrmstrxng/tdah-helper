# 0028. Offline search as a pure function in core instead of SQLite FTS5

- Status: Accepted
- Date: 2026-10-16
- Supersedes in part: [0019](0019-search-config-simple-unaccent-trgm.md) (the device side only; the server side stands)

## Context

ADR 0019 chose SQLite FTS5 for offline search. Building it in Phase 3 showed three problems:

- FTS5 matches whole tokens and prefixes, not typos. "anivesario" never finds "aniversário", and typo tolerance is the point for users with ADHD.
- The device runs three SQLite builds: op-sqlite on phones, wa-sqlite on web and sql.js in Expo Go. FTS5 and an unaccent tokenizer are not guaranteed on all of them.
- PowerSync exposes synced tables as views over its own storage. An FTS5 index would need triggers on internal tables that PowerSync manages.

## Options considered

- **A pure fuzzy matcher in `packages/core`, run in memory over the live notes** (chosen).
- FTS5 with the `trigram` tokenizer: closer to typo tolerance, but depends on the SQLite build and still needs the triggers.
- A JavaScript search library (MiniSearch, Fuse.js): another dependency for what is about 100 lines, and harder to make match the domain rules exactly.

## Decision

`searchDocuments` in `packages/core` normalizes text (NFD, accents removed, lowercase), splits it into words and requires every query word to match a word of the note: exactly (score 4), as a prefix (3) or within an edit distance (optimal string alignment) of 0, 1 or 2 depending on word length (1). The app builds one document per live note (title, content and field values, archived notes included) and ranks by score.

## Consequences

- One rule on every platform, tested in `core` without a database.
- Cost grows with the number of notes. A personal notebook of a few thousand notes searches instantly; past roughly 10 000 notes this needs an index, and this ADR should be revisited.
- The server keeps the `simple` config, `unaccent` and trigrams from ADR 0019 for any future server-side search.
