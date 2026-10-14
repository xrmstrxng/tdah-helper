# Notes and collections

## Notes

1. A note has an optional title and free content. Nothing else is required to save it.
2. A note saved without a collection belongs to the **Inbox**. The Inbox list shows every note with no live collection membership, so no membership row is needed and capture works before the first sync. The `inbox` collection row exists so the user can rename it.
3. A note can belong to **many collections** at once (`note_collections`). Editing the note changes it everywhere it appears; there are no copies.
4. A note's `kind` (`note`, `shopping_item`, `idea`, `artwork`) is set by the collection model it was created in and only changes which optional `fields` apply. Kinds are validated by Zod in `contracts`, not by a database enum.
5. Kind specific fields live in `fields`: `shopping_item` has `checked`, `link`, `price`, `status`; `idea` has `status` (`idea`, `want`, `doing`, `done`); `artwork` has `type` (series, film, music, book) and `status`. There is no rating in the MVP.
6. Every write that changes a note's title, content, fields, priority or collections updates `last_touched_at` (see [auto-archive](auto-archive.md)).
7. IDs are UUID v7 generated on the device, so a note exists before any server sees it.

## Collections

8. A collection has a `model`: `notes`, `checklist` or `person`.
9. A collection may have a parent (`parent_id`). Nesting depth is at most **3** (a root collection is depth 1). Moving or creating a collection that would exceed it fails with `COLLECTION_DEPTH_EXCEEDED`.
10. A collection can never be its own ancestor. A move that would create a cycle fails with `COLLECTION_CYCLE`.
11. Collections can be pinned (shown at the top of Browse), ordered manually (`sort_order`), marked as comfort, resurfacing, offline attachments or locked.
12. A collection can set a `default_priority` for notes created in it (see [priority](priority.md)).

## System collections

13. Every user gets these collections on sign up, identified by `system_key`: `inbox`, `ideas`, `shopping` (with `grocery` and `online` sub-collections), `art`.
14. System collections store the key, never a translated name. The app shows the translated name until the user renames it; then the user's name is stored and shown.
15. System collections can be renamed but never deleted. Deleting one fails with `SYSTEM_COLLECTION_PROTECTED`.
16. `ideas` uses idea statuses; `shopping` and its sub-collections use the `checklist` model; `art` has no rating.

## Links and backlinks

17. A note can link to another note (`note_links`). A note cannot link to itself (`NOTE_LINK_TO_SELF`). The same pair is linked at most once.
18. Every link is visible from both sides: the target shows the source as a backlink.
19. A note that mentions a known person (by `@name` or a matching name the user confirmed) shows up on that person's page.

## Inline shortcuts

20. Inline shortcuts are optional: `#collection` adds the note to a collection, `@person` adds it to a person, `[[note title]]` links to a note.
21. Typing a shortcut that does not match anything offers to create the collection, person or note; nothing is created without that tap.
22. Removing the shortcut text does not remove the membership or link; those are changed through the note's chips.

## Comfort collections

23. A collection marked `comfort` is shown as cards in "hard day" mode. The mode is optional and off by default.

## Trash

24. Deleting a note or collection is a soft delete: `deleted_at` is set and the item moves to Trash.
25. Items in Trash can be restored for **30 days**. After that a server job purges them permanently (daily at 03:00 UTC; `calculateTrashPurgeCutoff` in `core`). The removal syncs to every device.
26. Deleting a collection does not delete its notes. Notes that belong to no other collection return to the Inbox.
27. Soft deletes are synced as tombstones so every device removes the item.
