# 0019. Search: simple config with unaccent and trigrams

- Status: Accepted; the device side is superseded by [0028](0028-offline-search-in-core-instead-of-fts5.md)
- Date: 2026-10-14

## Context

Notes mix languages, and users with ADHD make typos. Searching "aniversario" must find "aniversário".

## Options considered

- **`simple` text search config with `unaccent` and `pg_trgm` on the server; SQLite FTS5 on the device** (chosen).
- Language-specific configs (portuguese, english): wrong stemming for mixed-language notes.
- An external search engine: one more service to host.

## Decision

The server uses a generated `search` tsvector with the `simple` config over unaccented text, plus trigram similarity for typos. The device uses FTS5 for offline fuzzy search. Extensions are created by `infra/postgres/init`.

## Consequences

- No stemming: "notas" does not match "nota" unless trigrams catch it.
- Search works offline from Phase 3.
