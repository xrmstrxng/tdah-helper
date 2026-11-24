# Auto-archive

1. A note is **touched** when its title, content, fields, priority, collections, links, attachments ([attachments](attachments.md) rule 6) or event change. Opening or reading a note does not touch it.
2. Every touch sets `last_touched_at` to the time of the change.
3. A note in the Inbox whose `last_touched_at` is older than `auto_archive_days` (preference, default **30**) is archived: `archived_at` is set.
4. Archived notes leave the Inbox list only. They remain in search results, links and backlinks, people pages, automatic views and resurfacing.
5. Touching an archived note clears `archived_at`.
6. Notes with an upcoming event are never archived while an occurrence is in the future.
7. Archiving is calculated by a pure `core` function with `now` as a parameter, so tests use an injected clock.
8. Archive is not Trash: nothing is deleted and nothing expires.

## Optional review

9. The user can review 5 notes at a time (the oldest in the Inbox, one by one) and archive, keep, move to a collection or link each one, with buttons. The review is optional and never prompted by a badge or nag: it is a quiet link under the Inbox list.

## When it runs

10. The device archives when the app opens and each time it returns to the foreground, after a sync from that session has completed, so a note just touched on another device is not archived from stale data. Offline, it waits for the next connection.
11. Until preferences exist (Phase 5), `auto_archive_days` is the default 30.
