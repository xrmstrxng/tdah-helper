# Self-hosting

rec.to is meant to be self-hostable with one command. The stack is the API, Postgres, PowerSync and S3 compatible storage; the app syncs against your instance once `API_PUBLIC_URL` and `POWERSYNC_URL` point at addresses your devices can reach.

## Quick start

```sh
docker compose -f infra/docker-compose.yml up -d --build
curl http://localhost:3000/health/ready
```

The compose file is tuned for local use (default passwords, docs enabled). For a real deployment, copy it and change the values below.

## API environment variables

Validated at boot ([`env.ts`](../../apps/api/src/shared/config/env.ts)); the process exits with a clear message when one is missing or invalid.

| Variable                     | Required | Default                                  | Notes                                                                                                                                        |
| ---------------------------- | -------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                   | no       | `development`                            | `development`, `test` or `production`                                                                                                        |
| `PORT`                       | no       | `3000`                                   |                                                                                                                                              |
| `LOG_LEVEL`                  | no       | `info`                                   | `fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`                                                                                 |
| `CORS_ORIGINS`               | no       | empty (no browser origin allowed)        | Comma separated, for example the web app origin                                                                                              |
| `API_DOCS_ENABLED`           | no       | `true` in development, `false` otherwise | Serves `/docs` and `/openapi.json`                                                                                                           |
| `API_PUBLIC_URL`             | no       | `http://localhost:3000`                  | Public base URL of the API; issuer and audience of access tokens                                                                             |
| `BETTER_AUTH_SECRET`         | yes      |                                          | At least 32 random characters (`openssl rand -base64 32`). Changing it invalidates sessions and signing keys                                 |
| `POWERSYNC_URL`              | no       | `http://localhost:8080`                  | Where devices reach the PowerSync service                                                                                                    |
| `AUTH_RATE_LIMIT_PER_MINUTE` | no       | `10`                                     | Requests per minute per client IP on sign-in and on sign-up                                                                                  |
| `TRUST_PROXY`                | no       | `false`                                  | Set `true` behind a reverse proxy so rate limits see the client IP                                                                           |
| `DATABASE_URL`               | yes      |                                          | `postgres://user:password@host:5432/db`                                                                                                      |
| `S3_ENDPOINT`                | yes      |                                          | For example `https://<account>.r2.cloudflarestorage.com`                                                                                     |
| `S3_PUBLIC_ENDPOINT`         | no       | `S3_ENDPOINT`                            | Where devices upload and download attachments, when they reach the storage at another address (Docker, a phone on the LAN)                   |
| `TRANSCRIPTION_URL`          | no       | unset                                    | The Whisper ASR webservice for voice capture (`http://whisper:9000` in compose). Unset: the record button explains that voice capture is off |
| `S3_REGION`                  | no       | `us-east-1`                              | `auto` for R2                                                                                                                                |
| `S3_BUCKET`                  | yes      |                                          | Must exist; `/health/ready` checks it                                                                                                        |
| `S3_ACCESS_KEY_ID`           | yes      |                                          |                                                                                                                                              |
| `S3_SECRET_ACCESS_KEY`       | yes      |                                          |                                                                                                                                              |
| `S3_FORCE_PATH_STYLE`        | no       | `true`                                   | `true` for SeaweedFS and most self-hosted stores, `false` for AWS S3                                                                         |

## Production checklist

- The `whisper` service transcribes voice capture on the CPU and needs a few GB of RAM; leave `TRANSCRIPTION_URL` unset to run without it (the record button then says voice capture is off). Set `S3_PUBLIC_ENDPOINT` to the address devices reach the storage at.
- Put the API behind a reverse proxy that terminates **HTTPS** (Caddy, Traefik, nginx) and set `TRUST_PROXY=true`. Never expose it over plain HTTP.
- Generate `BETTER_AUTH_SECRET` with `openssl rand -base64 32` and keep it stable: changing it signs everyone out.
- Set `NODE_ENV=production`, strong database and storage credentials, and an explicit `CORS_ORIGINS`.
- Create the Postgres extensions `unaccent` and `pg_trgm` (the compose file does this through `infra/postgres/init`).
- Run Postgres with `wal_level=logical` and create a `powersync_storage` database (the compose file does both; `postgres-setup` also handles volumes created before PowerSync existed). The role PowerSync uses needs the `REPLICATION` attribute and read access to the synced tables; see the PowerSync self-hosting docs for a least-privilege role.
- Set a long random `PS_ADMIN_TOKEN` for PowerSync and serve PowerSync over HTTPS too (`POWERSYNC_URL`).
- Back up the Postgres volume and the object storage bucket.
- Use `/health/live` for the container health check and `/health/ready` for load balancer readiness.
- Keep secrets in environment variables or your platform's secret store, never in the repository.

## Web app hosting

The web build is a static single page app (`npx expo export --platform web`). It needs no special headers. Serve the `@powersync/` folder that the build contains at the site root (the PowerSync web worker lives there).
