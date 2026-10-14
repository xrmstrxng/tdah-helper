# 0014. Code quality rules

- Status: Accepted
- Date: 2026-10-14

## Context

Code written by several people and agents drifts without explicit, checkable rules.

## Options considered

- **Explicit principles plus lint limits treated as alarms** (chosen).
- No size limits: large files go unnoticed.
- Hard limits as targets: leads to arbitrary splits.

## Decision

KISS and YAGNI by default; DRY for knowledge only; SOLID where it pays off. Function rules (command-query separation, naming). ESLint: `max-lines` warn 500 and error 800, `max-lines-per-function` warn 80, `complexity` 15, `max-depth` 4, `max-params` 4. typescript-eslint `strict-type-checked`, no import cycles, no literal UI strings, Prettier, Conventional Commits, no em or en dashes in prose. Never `eslint-disable` to dodge a limit. Details in [AGENTS.md](../../AGENTS.md).

## Consequences

- When a limit fires, split by responsibility or leave it and explain in the PR.
- Legit large files are listed as exceptions in `eslint.config.mjs`.
