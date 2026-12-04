# Local setup

## Requirements

- **Node.js 24** or newer.
- **pnpm 12** (`npm install --global pnpm@12`, or `corepack enable`). The exact version is pinned in `packageManager` in the root `package.json`.
- **Docker** with Docker Compose, for Postgres, object storage and the containerized API.
- For native builds: Android Studio with an emulator (Android) and Xcode with a simulator (iOS, macOS only). Not needed for web.

## First run

```sh
git clone https://github.com/xrmstrxng/tdah-helper.git
cd tdah-helper
pnpm install          # also installs the git hooks (husky)
pnpm build            # builds contracts and core, which the apps import
```

## Services

```sh
docker compose -f infra/docker-compose.yml up --build
```

| Service                                     | URL                                                                                  |
| ------------------------------------------- | ------------------------------------------------------------------------------------ |
| API                                         | http://localhost:3000 (`/health/live`, `/health/ready`, `/docs`)                     |
| Postgres 18 (with `unaccent` and `pg_trgm`) | `postgres://echodump:echodump@localhost:5432/echodump`                               |
| PowerSync                                   | http://localhost:8080 (devices sync here; `POWERSYNC_PORT` in `infra/.env` moves it) |
| Object storage (SeaweedFS, S3 API)          | http://localhost:8333, bucket `echodump`, key `echodump` / `echodump-secret`         |

To run the API from source with hot reload instead of the container, start only the dependencies and use `pnpm dev`:

```sh
docker compose -f infra/docker-compose.yml up postgres storage
cp apps/api/.env.example apps/api/.env
pnpm --filter @recto/api dev
```

## App

```sh
pnpm --filter @recto/mobile web       # web, at http://localhost:8081
pnpm --filter @recto/mobile android   # builds and installs the development client
pnpm --filter @recto/mobile ios       # macOS only
```

The app uses a **development build** (`expo-dev-client`), not Expo Go, because it needs native modules. The first `android` or `ios` run compiles the native project (it creates `apps/mobile/android` or `ios`, which are git ignored). After that, `pnpm --filter @recto/mobile dev` starts Metro and the installed development client connects to it.

The app talks to the API at `EXPO_PUBLIC_API_URL` (default `http://localhost:3000`). On an Android emulator use `http://10.0.2.2:3000`; on a physical device use your computer's LAN address, for example `EXPO_PUBLIC_API_URL=http://192.168.0.10:3000 pnpm --filter @recto/mobile dev`. The web app at `http://localhost:8081` is already allowed by the API's `CORS_ORIGINS`.

**Quick check on a phone with Expo Go** (no native build): install Expo Go for the same SDK, put the phone on the same Wi-Fi, then run `EXPO_PUBLIC_API_URL=http://<your LAN IP>:3000 npx expo start --go` inside `apps/mobile` and scan the QR code. Expo Go covers every native module the app uses today; once a module outside Expo Go is added, use a development build. If the phone cannot reach your computer (VPN, guest network), add `--tunnel` for Metro, but the API still has to be reachable at that URL.

On a phone, two more addresses matter: set `S3_PUBLIC_ENDPOINT=http://<your LAN IP>:8333` in `infra/.env` so images upload and download from the phone, and `POWERSYNC_PUBLIC_URL` as above. The `whisper` service downloads its model (a few hundred MB) on first start and transcribes on the CPU; `WHISPER_MODEL=base` in `infra/.env` is faster on a slow machine.

To check the Portuguese UI, set the device or browser language to Portuguese. The app follows the system light or dark setting.

## Everyday commands

| Command                                | What it does                                             |
| -------------------------------------- | -------------------------------------------------------- |
| `pnpm dev`                             | API and app in watch mode                                |
| `pnpm lint`                            | ESLint, dependency rules and the dash check              |
| `pnpm typecheck`                       | TypeScript in every package                              |
| `pnpm test`                            | All tests (see [testing](testing.md))                    |
| `pnpm build`                           | Builds packages and the API                              |
| `pnpm openapi`                         | Regenerates `apps/api/openapi.json` (commit the result)  |
| `pnpm --filter @recto/api db:generate` | Writes a SQL migration after a schema change (commit it) |
| `pnpm format`                          | Prettier                                                 |

## Git hooks

- `pre-commit` runs Prettier, ESLint and the dash check on staged files.
- `commit-msg` runs commitlint: Conventional Commits, an allowed scope (`mobile`, `api`, `core`, `contracts`, `ui`, `infra`, `repo`, `deps`) and no em or en dashes.

## Troubleshooting

- **Metro cannot resolve a workspace package:** run `pnpm build` (the app imports `contracts` from `dist`) and restart Metro with `--clear`.
- **`/health/ready` returns 503:** Postgres or storage is not up yet, or `apps/api/.env` points elsewhere. The response `traceId` matches the API log line with the cause.
- **Expo version warnings:** run `npx expo install --check` inside `apps/mobile`.
