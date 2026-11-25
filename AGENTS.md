# AGENTS.md

Context for anyone (human or agent) changing this repository. Keep it short: it points to the docs instead of repeating them.

## What this is

**rec.to** (formerly EchoDump): an open source (AGPL-3.0), local-first note app for people with ADHD. Tagline: "Record now. Recover later." iOS, Android and web from one Expo codebase, a small NestJS API, PostgreSQL, PowerSync for sync. Product: [docs/product/vision.md](docs/product/vision.md). Identity and theme: [docs/design/themes.md](docs/design/themes.md).

Brand rules: the name is always lowercase `rec.to`. One theme, light and dark. The navy accent (`now`) is rare: recap dot, primary Save, selected options; as text it is `att`. Wine is only for the record button and the logo dot (`record`) and what is late (`late`). Screen titles use the display font; section labels are mono uppercase. Collections are shown as "Spaces"; the "Recaps" tab is the inbox of every note with search, filters and an order, and Home shows today's recaps (ADR 0040); code keeps `collection` and `today`. The on-device keys `echodump.session` and `echodump.db` and the local infra names keep the old name on purpose.

## Structure

```
apps/mobile         Expo app: app/ (routes), src/features/, src/shared/, src/i18n/
apps/api            NestJS: src/modules/<module>/, src/shared/, src/openapi/
packages/core       Pure business rules (functional core)
packages/contracts  Zod schemas, types, error catalog
packages/ui         Design system: theme tokens, fonts, atoms, molecules
infra/              docker compose (Postgres, object storage, API)
docs/               Product, domain rules, architecture, design, ADRs, guides, plan
```

## Commands

```sh
pnpm install                                   # also installs git hooks
pnpm dev                                       # API and app in watch mode
pnpm lint                                      # ESLint + dependency rules + dash check
pnpm typecheck
pnpm test
pnpm build
pnpm openapi                                   # regenerate apps/api/openapi.json, commit it
pnpm --filter @recto/api db:generate        # SQL migration after a schema change, commit it
pnpm e2e:web                                   # web end-to-end test (stack + web dev server running)
docker compose -f infra/docker-compose.yml up  # Postgres, storage, API
```

Setup details: [docs/guides/local-setup.md](docs/guides/local-setup.md).

## Where to look

- **Domain rules** (numbered, cite them in tests): [docs/domain/](docs/domain/)
- **Decisions:** [docs/adr/](docs/adr/)
- **Plan and current phase:** [docs/plan/](docs/plan/)
- **Architecture:** [docs/architecture/](docs/architecture/)
- **Design and themes:** [docs/design/](docs/design/)

## Workflow rules

1. Read this file, the current phase file and the relevant `docs/domain/` files before coding.
2. Work task by task. After each task: one Conventional Commit, tick the checkbox, append to the progress log. Write tests with the code, but run lint, typecheck and tests (unit, integration, e2e, browser checks) only when the maintainer asks; the commit hook still lints staged files. Decided by the maintainer on 2026-11-23 to save time.
3. If a domain rule is unclear or contradictory, ask instead of guessing. If you change a rule or decision, update the doc or ADR in the same commit.
4. **Keep docs in sync without being asked**, once per phase: before closing the phase, update domain rules, architecture, ADRs (a new or superseding one; never edit an accepted decision), guides, both READMEs, this file and the phase file in one docs commit. Exceptions that stay in the task's own commit: `openapi.json` (CI checks it) and a domain rule the task changes. Decided by the maintainer on 2026-10-15 to shorten phases.
   - The browser end-to-end test (`pnpm e2e:web`) also runs once, at the end of the phase. Unit and integration tests still run after every task.
5. Never implement anything out of scope or post-MVP, even if it seems easy.
6. At the end of a phase: verify every acceptance criterion, fill the review summary, **stop** and wait for approval.
7. Verify libraries against their current documentation (or the docs bundled in `node_modules`), not memory. When docs conflict with a decision, follow the docs and record the deviation in an ADR.
8. Ask before irreversible or ambiguous decisions. Decide small technical choices, document them briefly, continue.

## Architecture in one paragraph

Modular monolith with a **functional core and an imperative shell**. `core` is pure (no DB, network, React, Expo, NestJS, Drizzle; now and timezone are parameters) and depends only on `contracts`. Rules run on the device before writing and on the API when receiving uploads. API modules: controller (HTTP and validation only), service (orchestrates, calls `core`), repository (Drizzle, always filtered by `user_id`). App: routes compose components and call hooks; hooks hold logic; a feature never imports another feature. Interfaces only where two real implementations exist. Dependency rules are enforced by dependency-cruiser. See [docs/architecture/overview.md](docs/architecture/overview.md).

## Principles

- **KISS and YAGNI by default.** No speculative options, flags or abstractions. Deliberate exceptions: i18n, sync columns with client IDs, the error catalog ([ADR 0020](docs/adr/0020-day-one-exceptions-to-yagni.md)).
- **DRY applies to knowledge, not similar-looking code.** Business rules only in `core`; types and errors only in `contracts`; theme values only in `packages/ui`. Duplicate UI code once; extract on the third occurrence.
- **SOLID where it pays off** (NestJS services, platform adapters).

## Functions

- A function does exactly what its name says. No hidden side effects.
- Command-query separation: return information or change state, never both.
- "And" in a name means two functions. A boolean flag that switches behavior means two functions.
- Orchestrators only call other functions; detail functions only do the detail.
- Naming: verbs for actions; `is`, `has`, `can`, `should` for booleans; `get` (cheap), `load` or `fetch` (I/O), `calculate` (pure computation). Avoid `handle`, `process`, `manage`, `data` outside UI entry points.
- Comments explain **why**, never what.

## Size limits (ESLint)

`max-lines` warn 500, error 800 · `max-lines-per-function` warn 80 · `complexity` 15 · `max-depth` 4 · `max-params` 4 (use an object beyond that).

Limits are alarms, not targets. When one fires, ask whether the file has more than one responsibility; if yes, split by responsibility; if no, leave it and say so in the PR. Never split arbitrarily (part1, helpers2). **Never add `eslint-disable` to dodge a rule.** Legit large files are listed as exceptions in `eslint.config.mjs`. One component per file. No generic `utils.ts` or `helpers.ts`. Barrels only for package public APIs.

## i18n rule

Every visible string goes through `t()` with keys in both `apps/mobile/src/i18n/locales/en.json` and `pt-BR.json`. Dates and numbers through `Intl` or `date-fns`. Code, comments, commits and docs in English. See [docs/architecture/i18n.md](docs/architecture/i18n.md).

## Error rule

Business code throws only `AppError(code, ...)` with a code from the catalog in `packages/contracts/src/errors/`. Never `throw new Error()` in business code. Every API error is Problem Details. The app translates `code`, never shows server text. Adding an error: catalog entry, EN and PT-BR translations, a test. See [docs/architecture/errors.md](docs/architecture/errors.md).

## Writing, commits and pull requests

- **Never use em dashes or en dashes in prose** (docs, comments, commits, UI strings). Use commas, colons, parentheses or separate sentences. `pnpm lint` and commitlint enforce it.
- Conventional Commits: `type(scope): subject`. Types: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci`, `chore`, `style`, `revert`. Scopes: `mobile`, `api`, `core`, `contracts`, `ui`, `infra`, `repo`, `deps`. Breaking changes: `!` plus a `BREAKING CHANGE:` footer. Subjects become the changelog, so write them for humans.
- Branches: `feat/...`, `fix/...`, `docs/...`. `main` is protected.
- Commits and PRs are authored by the maintainer. **No AI attribution**: no `Co-Authored-By` trailer for an AI, no "Generated with" line, no mention of AI assistance in commits, PR titles, PR descriptions or the changelog. `.claude/settings.json` disables Claude Code's attribution.
- PR descriptions follow [the template](.github/pull_request_template.md) and nothing else.
