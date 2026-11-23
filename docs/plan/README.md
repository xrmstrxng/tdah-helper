# Delivery plan

| Phase | File                                                            |
| ----- | --------------------------------------------------------------- |
| 0     | [Foundation](phase-0-foundation.md)                             |
| 1     | [Auth and security](phase-1-auth-and-security.md)               |
| 2     | [Notes and sync](phase-2-notes-and-sync.md)                     |
| 3     | [Organization](phase-3-organization.md)                         |
| 4     | [Scheduling](phase-4-scheduling.md)                             |
| 4b    | [Rebrand and redesign](phase-4b-rebrand-and-redesign.md)        |
| 5     | [Priority and preferences](phase-5-priority-and-preferences.md) |
| 6     | [Themes and motion](phase-6-themes-and-motion.md)               |
| 7     | [MVP extras](phase-7-mvp-extras.md)                             |

Phases run in order. **A phase starts only after the maintainer explicitly approves the previous one.**

Every phase file has: Goal, In scope, Out of scope, Tasks (checkboxes, one commit each), Acceptance criteria (verifiable commands and results), Progress log (dated entries) and Review summary.

## Workflow rules

1. Read [AGENTS.md](../../AGENTS.md), the current phase file and the relevant [domain](../domain/) files before coding.
2. Work task by task. Before each task, restate its acceptance-relevant criteria; after it, commit (Conventional Commit), tick the checkbox and append to the progress log. Tests are written with the code but run only when the maintainer asks (maintainer decision, 2026-11-23); the commit hook still lints staged files.
3. If a rule in `docs/domain/` is unclear or contradictory, ask instead of guessing. If you change a rule or decision, update the doc or ADR in the same commit.
4. **Keep documentation updated automatically, without being asked**, once per phase (maintainer decision, 2026-10-15). Before closing a phase, run a docs audit and update everything the phase changed in one docs commit: `docs/domain/` (rules), `docs/architecture/` (how it works now), a new ADR (new decision) or a superseding ADR (changed decision; never edit an accepted ADR's decision), `docs/guides/`, both READMEs, `AGENTS.md` and the phase file. Two things still go in the task's own commit: the regenerated `openapi.json` (CI fails when it is stale) and any domain rule the task changes. The browser end-to-end test (`pnpm e2e:web`) also runs once at the end of the phase; unit and integration tests run after every task.
5. Commits and pull requests: Conventional Commits that read well in a changelog, no em or en dashes in prose, no AI attribution.
6. Do not implement anything from "Out of scope" or post-MVP, even if it seems easy.
7. At the end of the phase, verify every acceptance criterion, fill the review summary (what was built, how to try it, deviations, open questions), and **stop**.

## Definition of done (every phase)

- `pnpm lint`, `pnpm typecheck` and `pnpm test` pass; CI is green.
- Documentation is in sync with the code (rule 4), including `openapi.json`.
- English and Brazilian Portuguese strings exist for any new UI.
- No new `eslint-disable`.
- The phase file is updated (tasks, progress log, review summary).
- Then **stop for review**.
