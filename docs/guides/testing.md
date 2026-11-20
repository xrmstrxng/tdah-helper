# Testing

`pnpm test` runs everything below except end to end flows. CI runs it on every pull request.

| Where                | Tool                                               | What                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/core`      | Vitest                                             | Pure rules, heavily tested. Tests cite domain rules ("scheduling rule 7"). Inject `now` and the timezone; never rely on the real clock.                                                                                                                                                                                                                              |
| `packages/contracts` | Vitest                                             | Error catalog shape, `AppError`                                                                                                                                                                                                                                                                                                                                      |
| `packages/ui`        | Vitest                                             | **WCAG AA contrast** for every theme and appearance                                                                                                                                                                                                                                                                                                                  |
| `apps/api`           | Vitest + supertest                                 | Unit tests (Problem Details mapping, env parsing) and the HTTP pipeline with fake dependencies. Integration tests (`*.integration.test.ts`) run against a real Postgres 18 with **Testcontainers** and need Docker running.                                                                                                                                          |
| `apps/mobile`        | Jest (`jest-expo`) + React Native Testing Library  | Hooks and screens, locale file parity                                                                                                                                                                                                                                                                                                                                |
| `scripts/`           | `node --test`                                      | Repository rules: dash check, commitlint config, dependency rules, release-please bump rules                                                                                                                                                                                                                                                                         |
| End to end (web)     | playwright-core with an installed Chromium browser | `pnpm e2e:web`: capture online and offline, sync to Postgres, Trash, a second device, draft recovery (Phase 2); collections, a note in two collections, shortcuts, people, suggestions, search and auto-archive (Phase 3); typed dates, undo, repetition, per-occurrence done, birthdays and Today (Phase 4); auto lists, Later, mood and a pet in Spaces (Phase 4b) |
| End to end (native)  | Maestro                                            | `apps/mobile/.maestro/`: create a note and find it in the Inbox                                                                                                                                                                                                                                                                                                      |

## Conventions

- Tests sit next to the code they test (`*.test.ts`, `*.test.tsx`). Exception: nothing goes in `apps/mobile/app/` because every file there is a route.
- A bug fix starts with a failing test.
- Name tests by behavior ("maps a ZodError to VALIDATION_FAILED"), not by function.
- Do not mock what you own in `core`; pass data in.

## End to end

**Web** (`e2e/web/notes.e2e.mjs` for Phase 2, `e2e/web/organization.e2e.mjs` for Phase 3, `e2e/web/scheduling.e2e.mjs` for Phase 4, `e2e/web/redesign.e2e.mjs` for Phase 4b, shared setup in `e2e/web/harness.mjs`), against the real stack:

```sh
docker compose -f infra/docker-compose.yml up -d --build
pnpm --filter @recto/mobile web     # dev server on http://localhost:8081, keep it running
pnpm e2e:web                           # E2E_BROWSER=chrome to use Chrome instead of Edge
```

The test stops and starts the PowerSync container to simulate losing the connection, because a browser's offline mode does not cut the sync worker's stream. The browser must reach the PowerSync URL the API hands out: if `infra/.env` sets `POWERSYNC_PUBLIC_URL` to a LAN address for phone testing and the machine changed networks, start the API with `POWERSYNC_PUBLIC_URL=http://localhost:8080` for the run. Screenshots go to `E2E_SCREENSHOTS` (default: current folder). The dev server shows an error toast when PowerSync stops; the harness hides it, since it would cover the tab bar. If port 8080 is taken on your machine, publish PowerSync on another port with a compose override and set `POWERSYNC_PUBLIC_URL` to match.

**Native** with [Maestro](https://maestro.dev) on a development build (Expo Go cannot persist data):

```sh
maestro test apps/mobile/.maestro
```

Flows find elements by `testID`, so they work in any device language. Add a `testID` to anything a flow taps.

## Running one package

```sh
pnpm --filter @recto/api test
pnpm --filter @recto/mobile test -- --watch
pnpm --filter @recto/ui test
node --test scripts/*.test.mjs
```

## Manual checks

Some acceptance criteria need a device. Each phase file lists them with the steps. For example, Phase 4 documents how to confirm that reminders scheduled offline fire without connectivity.

## Reminders offline (manual)

Phase 4 acceptance, on a development build (browsers have no local notifications):

1. Create a note "Teste lembrete" with a date 10 minutes from now and the "At the time" reminder.
2. Send the app to the background (this recomputes the schedule), then turn on airplane mode.
3. The notification arrives at that time without a connection. Tap **Done** on it.
4. Turn the connection back on and open the app: the occurrence is done, and the change reaches the server.
