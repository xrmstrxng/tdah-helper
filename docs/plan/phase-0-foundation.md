# Phase 0: Foundation

## Goal

A repository where everything runs, with complete documentation and the base theme.

## In scope

- Monorepo (pnpm and Turborepo), TypeScript configs, ESLint with every rule from [ADR 0014](../adr/0014-code-quality-rules.md), Prettier, dependency rules, commitlint, husky, lint-staged, release-please, the dash check, `.claude/settings.json` without AI attribution.
- All docs, ADRs, `AGENTS.md` and `CLAUDE.md` (root, mobile, api, core), README in English and Portuguese, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY, pull request and issue templates, LICENSE (AGPL-3.0) and the `license` field in every package.json.
- `packages/contracts`: error catalog (general and auth codes), `AppError`, Problem Details types.
- `packages/ui`: theme tokens for 4 themes in light and dark (values only), contrast test, Text and Button atoms with the Minimal theme.
- `apps/api`: NestJS skeleton, env validation, pino logging with traceId, request-id middleware, `ProblemDetailsFilter`, helmet and CORS, health endpoints, OpenAPI and `/docs`.
- `apps/mobile`: Expo and Expo Router (development client configured), i18n (en, pt-BR), Minimal theme with Geist fonts, home with "Create note" and "Browse" (placeholders), light, dark and auto.
- `infra/docker-compose.yml`: Postgres (with `unaccent` and `pg_trgm`), S3 compatible storage, API.
- CI workflow.

## Out of scope

Auth, tables, sync, PowerSync, any business rule in `core`, the other themes in the app.

## Tasks

- [x] Monorepo, TypeScript, ESLint, Prettier, dependency rules, commitlint, husky, lint-staged, dash check, Claude Code attribution settings (`a469eaa`)
- [x] release-please with SemVer from commits (`f4ec64a`)
- [x] `packages/contracts`: error catalog, `AppError`, Problem Details (`08aa008`)
- [x] Fix: dependency rules ignored resolved packages; hoisted linker moved to `pnpm-workspace.yaml` (`5de78e6`)
- [x] `packages/ui`: tokens for all themes, contrast test, Text and Button (`b08b3f7`, `1828680`)
- [x] `apps/api`: NestJS skeleton with health, Problem Details, logging and OpenAPI (`205cdcd`)
- [x] `infra/docker-compose.yml` (`0359ad2`)
- [x] `apps/mobile`: Expo app with home, i18n and light and dark (`7cd5732`)
- [x] CI and release-please workflows (`6be19ae`)
- [x] Empty `packages/core` package (`4891a23`)
- [x] Documentation, ADRs, agent files, community files and templates (`48b5b14`, `1fb89cf`)
- [x] Longer timeouts for cold test runs (`a6bba3c`)

## Acceptance criteria

| Criterion                                                                                                                        | How to verify                                                             | Result                                                                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install && pnpm lint && pnpm typecheck && pnpm test` pass on a clean clone                                                 | Run the commands                                                          | Pass locally (Windows, Node 24.19, pnpm 12.11)                                                                                                                                                                                                    |
| `docker compose up` starts Postgres, storage and API; `/health/ready` and `/health/live` return 200                              | `docker compose -f infra/docker-compose.yml up --build`, then `curl` both | **Not run**: Docker is not installed on the development machine. The API was run from the build: `/health/live` 200; `/health/ready` 503 Problem Details with dependencies down; 200 with dependencies up in `app.test.ts`. Needs a manual check. |
| Unknown route returns `application/problem+json` with `code: "RESOURCE_NOT_FOUND"` and a `traceId`                               | `curl -i localhost:3000/v1/unknown`; `app.test.ts`                        | Pass                                                                                                                                                                                                                                              |
| `/docs` renders the OpenAPI page in development                                                                                  | Open http://localhost:3000/docs                                           | Pass (HTTP 200 with the Scalar page and its CSP; not opened in a browser)                                                                                                                                                                         |
| App runs on iOS simulator, Android emulator and web; home shows both buttons, translated in pt-BR; follows system light and dark | `pnpm --filter @echodump/mobile web                                       | android                                                                                                                                                                                                                                           | ios` | Web: pass (exported bundle rendered in headless Edge in English, Portuguese, light and dark). iOS and Android: **not run** (no simulator or Android SDK on the machine). `expo-doctor` passes 21 of 21 checks. |
| Contrast test passes for all 8 theme and appearance combinations                                                                 | `pnpm --filter @echodump/ui test`                                         | Pass (72 pair checks)                                                                                                                                                                                                                             |
| A dependency rule violation fails lint                                                                                           | `node --test scripts/dependency-rules.test.mjs` (core importing React)    | Pass                                                                                                                                                                                                                                              |
| Every ADR exists                                                                                                                 | [docs/adr](../adr/README.md)                                              | Pass (0001 to 0022 plus 0023 to 0025)                                                                                                                                                                                                             |
| Em dash or non Conventional subject rejected by commitlint; dash check fails on Markdown with one                                | `node --test scripts/commitlint.test.mjs scripts/check-dashes.test.mjs`   | Pass                                                                                                                                                                                                                                              |
| No `Co-Authored-By` trailer; `.claude/settings.json` disables PR attribution                                                     | `git log --format=%B \| grep -i co-authored-by`; read the settings file   | Pass (no trailer in any commit; `attribution.commit` and `attribution.pr` are empty)                                                                                                                                                              |
| release-please config valid; `feat` minor, `fix` patch, pre-1.0 breaking minor                                                   | `node --test scripts/release-config.test.mjs`                             | Pass                                                                                                                                                                                                                                              |

## Progress log

- **2026-10-14**: Monorepo, tooling, release-please and the error catalog committed in an earlier session.
- **2026-10-14**: Found that the dependency rule `core-is-pure` passed silently once React was really installed (the `exclude` pattern dropped every `node_modules` import); fixed and covered by the existing test. pnpm 12 ignores `.npmrc`, so the hoisted linker moved to `pnpm-workspace.yaml`. Turbo started writing agent guidance into `AGENTS.md`; disabled with `agentGuidance: false`.
- **2026-10-14**: `packages/ui` with all palettes. Red Wine light `att` adjusted from `#556B2F` to `#51672C` for AA. Picked `done` colors (not in the brief).
- **2026-10-14**: API skeleton. nestjs-zod does not support NestJS 12, so OpenAPI uses zod-to-openapi ([ADR 0025](../adr/0025-openapi-without-nestjs-zod.md)). Request logs initially lacked `traceId`; fixed with `customProps`.
- **2026-10-14**: Docker compose. MinIO no longer publishes community images; SeaweedFS replaces it ([ADR 0024](../adr/0024-seaweedfs-for-local-object-storage.md)).
- **2026-10-14**: Expo SDK 57 app. Tests cannot live in `app/` (routes), so the home screen lives in `src/features/home`.
- **2026-10-14**: CI, empty `core` package, documentation.
- **2026-10-14**: A clean clone exposed a flaky first run: the API HTTP suite hit the 10 s hook timeout while turbo ran suites in parallel. Raised the API hook timeout and the Jest test timeout to 30 s; a second clean clone passes install, lint, typecheck and test on the first try.

## Review summary

### What was built

A monorepo where lint (ESLint, dependency rules, dash check), typecheck and tests (16 repository rule tests, 7 contracts, 74 ui, 19 api, 8 mobile) pass; a NestJS API with health checks, Problem Details errors, traceable JSON logs and OpenAPI docs; an Expo app whose home shows only "Create note" and "Browse", in English or Portuguese, light or dark; theme tokens for all four themes verified for WCAG AA; docker compose for local services; CI and automatic releases; and the full documentation set, which replaces the original brief as the source of truth.

### How to try it

```sh
pnpm install && pnpm build
pnpm lint && pnpm typecheck && pnpm test
docker compose -f infra/docker-compose.yml up --build
curl -i localhost:3000/health/ready
curl -i localhost:3000/v1/unknown
open http://localhost:3000/docs
pnpm --filter @echodump/mobile web
```

### Deviations from the brief

- **Repository and URLs:** the repository is `tdah-helper` and error type URIs point to `docs/architecture/errors.md` anchors on GitHub until the name and domain are decided ([ADR 0023](../adr/0023-project-urls-before-a-domain.md)). Bundle identifiers `com.echodump.app` are placeholders.
- **SeaweedFS instead of MinIO** ([ADR 0024](../adr/0024-seaweedfs-for-local-object-storage.md)).
- **zod-to-openapi instead of nestjs-zod**, Scalar for `/docs` ([ADR 0025](../adr/0025-openapi-without-nestjs-zod.md)).
- **Locale files** live in `apps/mobile/src/i18n/locales/` (the brief's §11 path) rather than `src/shared/`.
- **Theme values:** Red Wine light `att` darkened slightly; `done` colors chosen per theme (the brief listed the role without values). `collection.*` tokens wait for Phase 6.
- **`packages/core`** exists as an empty package so its `AGENTS.md` and dependency rule have a home; no rules yet.
- **Domain rule details beyond the brief**, written to make the rules complete and testable, to confirm: priority rule 4 (highest default wins for a note created in several collections) and rule 6 (escalation thresholds); notes and collections rule 26 (deleting a collection returns orphan notes to the Inbox); people and tags rule 15 (tag uniqueness ignores case and accents) and the default person suggestions list; scheduling rule 15 (February 29 birthdays); reminders rule 9 (quiet hours postpone instead of dropping); auto-archive rule 6 (notes with future events are never archived).

### Not verified on this machine

- `docker compose up` (no Docker installed).
- iOS simulator and Android emulator runs (no Xcode, Android SDK or Java).
- `/docs` was checked by HTTP status and CSP headers, not opened in a browser.

### Open questions for the maintainer

1. Confirm the domain rule details listed above, or tell me which to change.
2. Is `xrmstrxng` the right GitHub owner for links, security reports and the code of conduct contact?
3. Bundle identifier: keep `com.echodump.app` until the final name, or prefer something tied to the repository?
4. Turn on GitHub private vulnerability reporting and protect `main` in the repository settings (cannot be done from code).
