# Phase 3: Organization

## Goal

Collections, people, tags, links and search.

## In scope

- Sub-collections (max depth 3, no cycles, rules in `core`).
- Multi-collection membership.
- Default collections: Ideas with status, Shopping checklist with Grocery and Online, Art without rating.
- Person model and field suggestions (invite card, one question at a time, skip, only filled fields shown, editable).
- Sections.
- Tags (created inline, filter in Browse, People).
- Inline shortcuts (`#`, `@`, `[[`).
- Note links and backlinks; a mention of a known person shows on the person page.
- One-tap suggestions after save.
- Automatic views.
- Fuzzy search offline (FTS5) and the server search config.
- Pinned collections.
- Auto-archive (`last_touched_at`).
- Optional 5-note review.

## Out of scope

Events and reminders, priority escalation, attachments, user-defined models.

## Tasks

- [ ] Rules in `core`: collection tree, inline shortcuts and links, person mention suggestions, fuzzy search, auto-archive
- [ ] Server: tags, collection tags, note links and field suggestions tables; upload rules (cycle, depth, protected system collections, self link, tag names); sync streams; server search column
- [ ] App: local schema, note screen (edit, collections, links and backlinks), multi-collection membership
- [ ] Collections: list, sub-collections, create, rename, move, delete, pin; default collection models (Ideas status, Shopping checklist, Art)
- [ ] People: list, create, person page with sections and mentioning notes, field suggestion invite card, tags and tag filter
- [ ] Capture: inline shortcuts (`#`, `@`, `[[`) and one-tap suggestions after save
- [ ] Automatic views and offline search
- [ ] Auto-archive and the optional review of 5 notes
- [ ] Docs audit, browser end-to-end test and review summary

## Acceptance criteria

- `core` tests for tree rules, link extraction and suggestions.
- Moving a collection into its own descendant fails with `COLLECTION_CYCLE`.
- Depth 4 fails with `COLLECTION_DEPTH_EXCEEDED`.
- Deleting the Inbox fails with `SYSTEM_COLLECTION_PROTECTED`.
- A note in two collections edited once shows the change in both.
- Search finds "aniversário" when typing "aniversario", and with one typo.
- A note untouched for 30 days (injected clock) leaves the Inbox but is found by search.

## Progress log

- **2026-10-15**: Phase started. The maintainer asked to start before testing Phase 2 on the phone and to test both phases together later. Phase 2's open questions stay open; current behavior is kept until answered.

## Review summary

_Filled at the end of the phase._
