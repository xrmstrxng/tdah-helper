# 0010. English codebase, internationalized UI

- Status: Accepted
- Date: 2026-10-14

## Context

The project is open source and the maintainer's first users speak Brazilian Portuguese.

## Options considered

- **English for code and docs; UI in English and Brazilian Portuguese from day one** (chosen).
- Portuguese codebase: limits contributors.
- Add i18n later: retrofitting strings is expensive.

## Decision

Code, comments, commits and docs in English. i18next, react-i18next and expo-localization in the app, with a lint rule against literal UI strings. See [i18n](../architecture/i18n.md).

## Consequences

- Every UI change ships both translations.
- This is one of the day-one exceptions to YAGNI ([ADR 0020](0020-day-one-exceptions-to-yagni.md)).
