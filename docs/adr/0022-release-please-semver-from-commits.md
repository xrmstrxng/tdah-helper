# 0022. Versions and changelog from commits with release-please

- Status: Accepted
- Date: 2026-10-14

## Context

Changelogs written by hand drift, and version numbers should communicate impact.

## Options considered

- **release-please in manifest mode** (chosen).
- Changesets: requires a manual changeset file per change.
- Manual versions and changelog.

## Decision

Conventional Commits on `main` drive SemVer: `fix` bumps patch, `feat` bumps minor, `!` or `BREAKING CHANGE` bumps major. Before 1.0.0, breaking changes bump the minor (`bump-minor-pre-major`). Every app and package has its own version and changelog; `apps/mobile/app.json` is bumped too. 1.0.0 is released only when the maintainer declares the MVP stable. Changelog sections: Features, Bug Fixes, Performance, Reverts, Documentation.

## Consequences

- Commit subjects must be written for humans.
- `scripts/release-config.test.mjs` dry-runs the bump rules.
