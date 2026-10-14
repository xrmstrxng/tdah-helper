# Observability

Minimum for now ([ADR 0017](../adr/0017-minimal-observability.md)).

## Logs

- Structured JSON logs with `nestjs-pino` ([`logging.module.ts`](../../apps/api/src/shared/logging/logging.module.ts)). In development they are pretty printed.
- Every line logged during a request has `traceId`, the same value as the `x-request-id` response header and the Problem Details `traceId`.
- Request log: method, path (without query string), status, response time. **No bodies, no headers, no query strings.**
- Never log note content, field values, passwords or tokens. Reviewers check this in every pull request that adds a log call.
- Level is set with `LOG_LEVEL` (`fatal`, `error`, `warn`, `info`, `debug`, `trace`, `silent`; default `info`).

## Health checks

- `GET /health/live`: the process serves HTTP. Used as the container health check.
- `GET /health/ready`: Postgres (`SELECT 1`) and object storage (`HeadBucket`) answer within 2 seconds each. Use it for load balancer readiness.

## Later (out of the MVP)

Prometheus metrics, OpenTelemetry tracing, crash reporting with Sentry or GlitchTip for the API and the app.
