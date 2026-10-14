# 0005. PostgreSQL with JSONB

- Status: Accepted
- Date: 2026-10-14

## Context

The data is relational (notes in many collections, links, backlinks, people) with some flexible per-model fields.

## Options considered

- **PostgreSQL with JSONB for flexible fields** (chosen).
- MongoDB: relations and backlinks become `$lookup` or duplication, and the device database is relational anyway.

## Decision

PostgreSQL (18 locally) with Drizzle ORM. Flexible data in `fields jsonb`. Model, kind and status values are `text` validated by Zod, not enums.

## Consequences

- Joins, constraints and full text search in one database.
- New collection models need no migration.
