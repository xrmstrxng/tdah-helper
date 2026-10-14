# 0017. Minimal observability for now

- Status: Accepted
- Date: 2026-10-14

## Context

Debugging needs correlated logs; a full observability stack is not needed before users exist.

## Options considered

- **Structured logs with traceId and health checks** (chosen).
- Metrics, tracing and crash reporting from day one: setup and hosting cost with no users yet.

## Decision

nestjs-pino JSON logs with a `traceId` on every line, request logs without bodies or headers, `/health/live` and `/health/ready`. See [observability](../architecture/observability.md).

## Consequences

- Prometheus, OpenTelemetry and Sentry or GlitchTip are post-MVP.
