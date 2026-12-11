# Notes and collections

## Notes

1. A note has an optional title and free content. Nothing else is required to save it.
2. A note saved without a collection belongs to the **Inbox**. The Inbox list shows every note with no live collection membership, so no membership row is needed and capture works before the first sync. The `inbox` collection row exists so the user can rename it.
3. A note can belong to **many collections** at once (`note_collections`). Editing the note changes it everywhere it appears; there are no copies.
4. A note's `kind` (`note`, `shopping_item`, `idea`, `artwork`) is set by the collection model it was created in and only changes which optional `fields` apply. Kinds are validated by Zod in `contracts`, not by a database enum.
5. Kind specific fields live in `fields`: `shopping_item` has `checked`, `link`, `price`, `status`; `idea` has `status` (`idea`, `want`, `doing`, `done`); `artwork` has `type` (series, film, music, book) and `status` (`want`, `doing`, `done`). There is no rating in the MVP. In a list, one tap moves a status to the next value (wrapping around) and ticks a checklist item; checked items sink to the bottom.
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

23. A collection marked `comfort` (its options: "Comfort collection") is shown as cards in "hard day" mode. The mode is optional and off by default (Profile > Behavior > Hard day mode); when on, Home shows "Hard day?", which opens the live notes of every comfort collection (archived ones too) as cards, one at a time. Their order changes each day and stays the same all day. Nothing suggests the mode or reacts to the mood: the user opens it.

## Trash

24. Deleting a note or collection is a soft delete: `deleted_at` is set and the item moves to Trash.
25. Items in Trash can be restored for **30 days**. After that a server job purges them permanently (daily at 03:00 UTC; `calculateTrashPurgeCutoff` in `core`). The removal syncs to every device.
26. Deleting a collection does not delete its notes. Notes that belong to no other collection return to the Inbox.
27. Soft deletes are synced as tombstones so every device removes the item.

## Added in Phase 3

Numbered after the rules above so existing references stay valid.

### Collections and Trash

28. Deleting a collection moves its sub-collections to Trash with it, at the same moment. Restoring it brings back exactly what that deletion removed.
29. A collection restored after its parent was deleted comes back at the top level. A restored subtree has at most 3 levels, so it always fits (rule 9).
30. A collection whose subtree holds a system collection cannot be deleted (`SYSTEM_COLLECTION_PROTECTED`, rule 15).
31. Nothing nests inside the Inbox, and a move offers only the places rules 9 and 10 allow.

### Shortcuts

32. Shortcuts (rule 20) apply when a note is captured. Editing the note later does not apply them again, so a membership removed through the chips stays removed (rule 22).
33. `#name` and `@name` match ignoring case, accents, spaces, hyphens and underscores. A first name alone matches a person only when no other person has it. `[[title]]` matches a note by its title, or by its first line when it has none.
34. A known person named in a note without `@` is offered as a one-tap "put it on their page" after saving (rule 19); the same first-name rule applies.

### Automatic views

35. Views are lists computed from the notes, never folders to maintain. All of them include archived notes (see [auto-archive](auto-archive.md) rule 4).
36. **This week:** notes touched in the last 7 days (a rolling window, so the start of a week is never empty).
37. **About people:** notes on a person's page or in one of their sections.
38. **Lists:** the unchecked items of every checklist.
39. **Links:** notes that keep a web address (`http://`, `https://` or `www.`).
40. **With date** arrives with events in Phase 4.

### Search

41. Search works offline over the title, content and field values of every live note, archived ones included. It ignores case and accents and tolerates typos: none in words up to 3 letters, 1 up to 7 letters, 2 in longer words. Every word typed must match. See [ADR 0028](../adr/0028-offline-search-in-core-instead-of-fts5.md).

## Added in Phase 4b

42. **Auto lists.** Typing "- " or "* " at the start of a line turns it into "• ". Enter on a "• " or "N. " line starts the next item ("• " or "N+1. "); Enter on an item with no text ends the list and leaves an empty line. Pasted text is left as it is. There are no list buttons: typing "- " or "1. " is the way to start a list (maintainer, 2026-11-23).

## Added in the Phase 7 review

43. **Filters** (Recaps, the Filters button under the search box; maintainer, 2026-11-25) open a sheet where picks are added, changed or taken away, each one also removable from the row under the buttons. **Where** is one "or": any of the picked people, places and collections, or "All" of a kind ("Léo or Lisboa", "all people or Lisboa"). People and places show their three busiest pages (most live notes, picked ones always included) and "+N" for the rest, which opens the whole list with a typo tolerant search by name; a kind with no page says there is nothing to pick yet; a note in a profile's section counts as on that profile's page. **Tags**: any of the picked ones, through the note's collections (tags are on collections, people and tags rule 18). **Days** (Today, Tomorrow, Next 7 days, No date) and **status** (Overdue, Pending, Done), any of the picked ones within each (one pick each until 2026-11-30, when the maintainer asked for more), read the note's first live event in the user's time zone: done is `done_at` set, overdue a past date not done, pending a future one; undated notes have no status. The dimensions combine with "and". Picks apply as they are tapped; a filter alone lists the matching notes, typed words rank them (rule 41). `matchesFilters` in `core`.
44. **The inbox** ([ADR 0040](../adr/0040-recaps-is-the-inbox-of-every-note.md)): the Recaps tab lists every live note, archived ones included, with the search and filters of rules 41 and 43 and one of three orders: **Recent** (newest touched first; typed words rank instead), **Upcoming** (dated notes first, soonest first, then undated ones newest first) and **Priority** (Important first, then as Upcoming). A note overdue or due today carries its flag (scheduling rule 29). The Order button unfolds the orders, folds them once one is picked and reads "Order: Upcoming" from then on (maintainer, 2026-11-30). `compareNotes` in `core`.
45. **Rating** (maintainer, 2026-11-25; listed as post-MVP in the roadmap until then): a note can be given 1 to 5 stars from the five stars under its text ("Rate"); tapping the current star clears it. The rating is a column of the note (`rating`, null when none) and syncs like the rest. In the inbox it is a filter (the star counts picked, any of them, since 2026-11-30; "N★ or more" before; unrated notes match none) and an order (most stars first, unrated last, then newest touched). It is not exported to Markdown yet.
46. **"@" autocomplete** (maintainer, 2026-11-25): typing "@" and letters in the capture text offers the people whose names start with those letters, A to Z, ignoring accents and case; picking one writes the name in the text without the "@", in navy and underlined wherever it appears, and puts the note on that person's page (About); that person is not offered again when the note is saved. The same "@" in the Recaps search box offers people, and picking one filters by that person and takes the "@word" out of the query. Names typed without "@" keep working as in rule 19.
47. **Favorite** (maintainer, 2026-11-26): a note can wear a heart, toggled next to the stars on its page (`favorite` column, synced). Rows show the heart beside the heading. It is not a rating: a favorite is something to see again, a rating is how good a thing was.
48. **Home blocks** (maintainer, 2026-11-26), under today's recaps, each hidden when it has nothing to show and each with a look of its own so Home does not read as one long list of notes: **Important, no date** (up to three Important notes without a day, as rows); **Fav recap** (one favorite a day on a navy tint, the pick changing daily and staying all day, like comfort cards); **Dates coming up** (people's dates within 30 days as tiles with the days left, scheduling rule 13); **Did you know** (one filled field of a person or place a day, never a field that makes an event, as an outlined card naming the profile).
49. **Swipe actions** (maintainer, 2026-11-30): sliding a note row to the left in the Recaps inbox shows **Move to** and **Delete**. Dragging past 60% of the row fills the pane with Delete, and letting go deletes. Delete sends the note to Trash, where it waits 30 days as in rule 24. Move to opens a sheet with the user's spaces and profile pages; one tap takes the note out of every space and page it was in and puts it in the chosen one (its old memberships are soft deleted, like any removal). A note that is in a space also gets a quiet link at the end to go back to Random stuff, out of all of them (rule 2); a loose note, which is there already, does not.
