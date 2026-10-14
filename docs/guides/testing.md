# Testing

`pnpm test` runs everything below except end to end flows. CI runs it on every pull request.

| Where                | Tool                                              | What                                                                                                                                                                                                                                |
| -------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core`      | Vitest                                            | Pure rules, heavily tested. Tests cite domain rules ("scheduling rule 7"). Inject `now` and the timezone; never rely on the real clock.                                                                                             |
| `packages/contracts` | Vitest                                            | Error catalog shape, `AppError`                                                                                                                                                                                                     |
| `packages/ui`        | Vitest                                            | **WCAG AA contrast** for every theme and appearance                                                                                                                                                                                 |
| `apps/api`           | Vitest + supertest                                | Unit tests (Problem Details mapping, env parsing) and the HTTP pipeline with fake dependencies. From Phase 1, integration tests against a real Postgres with **Testcontainers** (auth, ownership, upload validation, error format). |
| `apps/mobile`        | Jest (`jest-expo`) + React Native Testing Library | Hooks and screens, locale file parity                                                                                                                                                                                               |
| `scripts/`           | `node --test`                                     | Repository rules: dash check, commitlint config, dependency rules, release-please bump rules                                                                                                                                        |
| End to end           | Maestro                                           | From Phase 2: create note, offline capture                                                                                                                                                                                          |

## Conventions

- Tests sit next to the code they test (`*.test.ts`, `*.test.tsx`). Exception: nothing goes in `apps/mobile/app/` because every file there is a route.
- A bug fix starts with a failing test.
- Name tests by behavior ("maps a ZodError to VALIDATION_FAILED"), not by function.
- Do not mock what you own in `core`; pass data in.

## Running one package

```sh
pnpm --filter @echodump/api test
pnpm --filter @echodump/mobile test -- --watch
pnpm --filter @echodump/ui test
node --test scripts/*.test.mjs
```

## Manual checks

Some acceptance criteria need a device. Each phase file lists them with the steps. For example, Phase 4 documents how to confirm that reminders scheduled offline fire without connectivity.
