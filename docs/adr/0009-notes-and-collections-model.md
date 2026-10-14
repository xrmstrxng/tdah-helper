# 0009. Everything is a note or a collection

- Status: Accepted
- Date: 2026-10-14

## Context

Users should not decide structure before writing, and people, lists and ideas must connect freely.

## Options considered

- **Notes and collections only, people as collections, models as data** (chosen).
- Separate tables per concept (people, events, lists): more migrations, rigid links.

## Decision

A note can be in many collections. People are collections with `model = 'person'`; sections are sub-collections; tags group people and collections. Collection models are data (field suggestions plus optional `core` rules), not tables.

## Consequences

- Adding a model needs no migration (see the pet example in [people-and-tags](../domain/people-and-tags.md)).
- Person data lives in `fields jsonb`, validated by Zod per model.
