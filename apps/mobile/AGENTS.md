# apps/mobile

Expo app for iOS, Android and web. Read the root [AGENTS.md](../../AGENTS.md) first.

## Local rules

- **Every visible string goes through `t()`**, with the key in both `src/i18n/locales/en.json` and `pt-BR.json`. ESLint fails on literal JSX text; `locales.test.ts` fails when the files differ.
- **Dates and numbers through `Intl` or `date-fns`** with the current locale. Never hand-format.
- **Routes in `app/` only compose components and call hooks.** Every file in `app/` is a route, so tests and helpers never live there.
- **Screens never touch the database.** Hooks load data (live queries), call `@echodump/core` rules and expose actions; components only render.
- **Features are independent:** `src/features/<feature>/{components,hooks,repository.ts}`. A feature never imports another feature; shared code goes to `src/shared/`.
- Colors, fonts and spacing come from `useTheme()` (`@echodump/ui`), never hardcoded.
- Every note action works offline (writes go to the local database). Do not sprinkle `if (offline)` in screens; offline behavior rule 3 (actions declaring `none`, `queue` or `online`) applies once a screen offers an online-only action besides sign-in and sign-up.
- Auth: the session token lives only in `expo-secure-store` on native (`localStorage` on web), the access token only in memory. Call the API as the user through `requestAuthorized(authSession, ...)` (`src/shared/api/`), which refreshes once on `SESSION_EXPIRED`. Being offline never signs the user out.
- Local data: read with `useQuery` (`@powersync/react`), write through the feature's `repository.ts` using `localDatabase` (`src/shared/sync/`). Generate IDs with `generateId()` (UUID v7). Never call the API for data: PowerSync syncs it.
- Show API failures with `t(getErrorTranslationKey(error))`, never the server text.
- Native modules need a development build (`pnpm android` or `pnpm ios`); keep versions aligned with `npx expo install --check`.

Tests: Jest with `jest-expo` and React Native Testing Library (`render` is async in v14: `await render(...)`).
