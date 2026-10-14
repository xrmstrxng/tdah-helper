# Auto-archive

1. A note is **touched** when its title, content, fields, priority, collections, links, attachments or event change. Opening or reading a note does not touch it.
2. Every touch sets `last_touched_at` to the time of the change.
3. A note in the Inbox whose `last_touched_at` is older than `auto_archive_days` (preference, default **30**) is archived: `archived_at` is set.
4. Archived notes leave the Inbox list only. They remain in search results, links and backlinks, people pages, automatic views and resurfacing.
5. Touching an archived note clears `archived_at`.
6. Notes with an upcoming event are never archived while an occurrence is in the future.
7. Archiving is calculated by a pure `core` function with `now` as a parameter, so tests use an injected clock.
8. Archive is not Trash: nothing is deleted and nothing expires.

## Optional review

9. The user can review 5 notes at a time and swipe to archive, move to a collection or link each one. The review is optional and never prompted by a badge or nag.
