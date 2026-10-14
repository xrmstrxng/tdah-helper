# 0021. License: AGPL-3.0

- Status: Accepted
- Date: 2026-10-14

## Context

EchoDump is about privacy and "your data is yours". Forks offered as a hosted service should stay open.

## Options considered

- **AGPL-3.0** (chosen).
- MIT: allows closed hosted forks.
- GPL-3.0: does not cover network use.

## Decision

The project is licensed under AGPL-3.0 (`AGPL-3.0-only` in every package.json). Modified versions distributed or offered as a network service must publish their source under the same license.

## Consequences

- Contributors agree their contributions are AGPL-3.0 (stated in CONTRIBUTING).
- Some companies avoid AGPL dependencies; acceptable for an end-user app.
