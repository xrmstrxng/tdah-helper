# Glossary (ubiquitous language)

Use these names everywhere: code, docs, UI translation keys, commits. Do not invent synonyms. Each concept's rules are numbered in its own file so tests and code can cite them ("scheduling rule 4").

| Term                        | Meaning                                                                                                                                              | Rules                                             |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Note**                    | The atomic unit. Optional title, content, optional fields.                                                                                           | [notes-and-collections](notes-and-collections.md) |
| **Collection**              | A container of notes. Has a `model`. Can be nested.                                                                                                  | [notes-and-collections](notes-and-collections.md) |
| **Collection model**        | `notes`, `checklist`, `person`, `pet` or `place`. Defines suggested fields and extra behaviors. Models are data, not tables.                         | [people-and-tags](people-and-tags.md)             |
| **Person**                  | A collection with `model = 'person'`.                                                                                                                | [people-and-tags](people-and-tags.md)             |
| **Section**                 | A sub-collection inside a person or collection.                                                                                                      | [people-and-tags](people-and-tags.md)             |
| **Tag**                     | User-created label grouping people and collections.                                                                                                  | [people-and-tags](people-and-tags.md)             |
| **Field suggestion**        | A suggested, never mandatory, field for a collection model.                                                                                          | [people-and-tags](people-and-tags.md)             |
| **Inbox**                   | System collection for unsorted notes. UI name "Random stuff" / "Coisas aleatórias".                                                                  | [notes-and-collections](notes-and-collections.md) |
| **Event**                   | Scheduling data attached to a note (date and time, repeat, location, travel time).                                                                   | [scheduling](scheduling.md)                       |
| **Occurrence**              | One instance of a repeating event.                                                                                                                   | [scheduling](scheduling.md)                       |
| **Reminder**                | An offset before an event when a notification fires.                                                                                                 | [reminders](reminders.md)                         |
| **Priority**                | `high` (Important), `normal`, `low` (Can wait).                                                                                                      | [priority](priority.md)                           |
| **Archive**                 | Automatic state for untouched notes; still searchable.                                                                                               | [auto-archive](auto-archive.md)                   |
| **Trash**                   | Soft-deleted items, purged after 30 days.                                                                                                            | [notes-and-collections](notes-and-collections.md) |
| **Resurfacing**             | "Remember this?", bringing old notes back.                                                                                                           | [reminders](reminders.md)                         |
| **Comfort collection**      | Collection shown in "hard day" mode.                                                                                                                 | [notes-and-collections](notes-and-collections.md) |
| **Link / backlink**         | A note pointing to another note; the target shows it as a backlink.                                                                                  | [notes-and-collections](notes-and-collections.md) |
| **Shortcut**                | `#collection`, `@person` or `[[note]]` typed in a note, applied when it is captured.                                                                 | [notes-and-collections](notes-and-collections.md) |
| **Suggestion (after save)** | A one-tap offer after capturing: link a mentioned person, or create what a shortcut named. Nothing happens without the tap.                          | [notes-and-collections](notes-and-collections.md) |
| **Invite card**             | The card on a person page asking one optional detail at a time, with skip.                                                                           | [people-and-tags](people-and-tags.md)             |
| **Automatic view**          | A list computed from the notes (This week, About people, Lists, Links), never a folder to maintain.                                                  | [notes-and-collections](notes-and-collections.md) |
| **Review**                  | The optional pass over 5 old Inbox notes: archive, keep, move or link each.                                                                          | [auto-archive](auto-archive.md)                   |
| **Profile**                 | A collection that is one thing with its own page: a person, a pet or a place.                                                                        | [people-and-tags](people-and-tags.md)             |
| **Space**                   | UI name for a collection, and for the People, Pets and Places lists. Code says `collection`.                                                         | [people-and-tags](people-and-tags.md)             |
| **Echo**                    | UI word for a note coming back: at a time, or later on a day the app picks. The Today agenda is shown as "Recaps" (named "Echoes" until 2026-11-23). | [scheduling](scheduling.md)                       |
| **Mood of the day**         | One of five faces per local day, optional and clearable.                                                                                             | [mood](mood.md)                                   |
| **Auto list**               | "- " typed at a line start becomes "• "; Enter continues the list.                                                                                   | [notes-and-collections](notes-and-collections.md) |
| **Effective priority**      | The priority a note is shown with: its stored priority, raised as its date approaches.                                                               | [priority](priority.md)                           |
| **Highlight budget**        | At most one strong item and three marked ones on a screen; the rest is calm.                                                                         | [priority](priority.md)                           |
| **Bill**                    | A commitment in a collection whose default priority is Important; has its own notification settings.                                                 | [reminders](reminders.md)                         |
| **Quiet hours**             | A daily window when notifications wait until it ends; Important ones can still come through.                                                         | [reminders](reminders.md)                         |

## Naming notes

- In code, priority values are `high`, `normal`, `low`. In the UI they are "Important", "Normal", "Can wait".
- "Commitment" is a UI word for a note that has an event. There is no separate commitment entity.
- "Bill" is a commitment in a collection whose default priority is Important (for example a "Bills to pay" section). The `bill` notification type applies to events in collections marked as bills (defined in Phase 4).
