# 0006. Local-first with SQLite and PowerSync

- Status: Accepted
- Date: 2026-10-14

## Context

Principle 5 (queue instead of block): capture and everything else must work offline, including data never opened before.

## Options considered

- **SQLite on the device synced with PowerSync** (chosen).
- HTTP cache plus a mutation queue: offline limited to data already opened.

## Decision

Every read and write goes to local SQLite; PowerSync streams the user's rows down and uploads queued changes through `/v1/sync/upload`. Last write wins per row.

## Consequences

- The API needs no CRUD endpoints per entity ([ADR 0018](0018-sync-based-api-surface-openapi.md)).
- Rules run on device and server, so they live in `core`.
- Web support depends on the PowerSync Web SDK; verified in Phase 2.
