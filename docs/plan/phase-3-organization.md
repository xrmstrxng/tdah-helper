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

- [ ] Collection tree rules in `core` and sub-collections
- [ ] Multi-collection membership
- [ ] Default collections with their models
- [ ] Person model, field suggestions table and invite card
- [ ] Sections
- [ ] Tags
- [ ] Inline shortcuts
- [ ] Links, backlinks and person mentions
- [ ] One-tap suggestions after save
- [ ] Automatic views
- [ ] Offline fuzzy search and server search
- [ ] Pinned collections
- [ ] Auto-archive
- [ ] Optional review of 5 notes
- [ ] Docs audit and review summary

## Acceptance criteria

- `core` tests for tree rules, link extraction and suggestions.
- Moving a collection into its own descendant fails with `COLLECTION_CYCLE`.
- Depth 4 fails with `COLLECTION_DEPTH_EXCEEDED`.
- Deleting the Inbox fails with `SYSTEM_COLLECTION_PROTECTED`.
- A note in two collections edited once shows the change in both.
- Search finds "aniversário" when typing "aniversario", and with one typo.
- A note untouched for 30 days (injected clock) leaves the Inbox but is found by search.

## Progress log

_No entries yet._

## Review summary

_Filled at the end of the phase._
