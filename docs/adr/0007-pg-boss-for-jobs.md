# 0007. pg-boss for background jobs

- Status: Accepted
- Date: 2026-10-14

## Context

Jobs such as purging Trash after 30 days are needed, but adding infrastructure hurts self-hosting.

## Options considered

- **pg-boss on the existing Postgres** (chosen).
- BullMQ: requires Redis.

## Decision

pg-boss runs inside the API process, storing jobs in Postgres. Added in Phase 2.

## Consequences

- No new service to run.
- Job throughput is bounded by Postgres, which is plenty for this workload.
