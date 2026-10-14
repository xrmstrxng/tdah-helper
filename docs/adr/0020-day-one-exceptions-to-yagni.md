# 0020. Day-one exceptions to YAGNI

- Status: Accepted
- Date: 2026-10-14

## Context

YAGNI is the default, but a few things are much more expensive to add later than to add now.

## Options considered

- **Three deliberate exceptions** (chosen).
- Strict YAGNI everywhere: costly retrofits.

## Decision

Built from day one even before they are strictly needed: (1) i18n in English and Brazilian Portuguese; (2) sync columns and client-generated UUID v7 IDs on every synced table; (3) the error catalog with Problem Details.

## Consequences

- Everything else waits until a phase needs it.
