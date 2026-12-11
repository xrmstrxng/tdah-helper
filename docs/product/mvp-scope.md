# MVP scope

The MVP is complete after [Phase 7](../plan/phase-7-mvp-extras.md). Rules for each concept live in [docs/domain](../domain/). Anything in "Out of the MVP" gets no code, tables, columns or flags.

## In the MVP

### Home and flow

- Home shows only two big actions: **Create note** and **Browse**. No other stimulus.
- **Optional home summary** (off by default): at most 3 items (next commitment and what is due today), smaller than the buttons, hidden when there is nothing for today.
- **Create note:** the text field opens with the keyboard up. The draft autosaves. "Done" saves locally; without a collection the note goes to the **Inbox** (UI name "Random stuff" / "Coisas aleatórias"). Afterwards, discreet one-tap suggestions ("Link to Ana?", "Create event Friday 3pm?") that vanish if ignored.
- **Browse:** Today view (commitments, bills, upcoming birthdays), collections, people, search.
- **Notification:** act directly on it ("Done/Paid", "Snooze 1 day") or open the note.

### Notes

- Optional title and free content. Optional detail chips under the text, dashed until filled: date, time, location, travel time, reminder, repeat, priority, collection.
- **A commitment is just a note with a date or time.** No "note vs event" choice before writing. Dates typed in the text ("sexta 15h", "friday 3pm") pre-fill chips (undoable).
- Optional inline shortcuts: `#collection`, `@person`, `[[note link]]`.
- Manual image attachments. Lists show a 📎 count, **no thumbnails**. Images are compressed on the device before upload.
- **Trash** with 30-day retention.
- **Autosave:** draft saved about 300 ms after typing stops, saved immediately when the app goes to the background, restored on reopen.

### Organization

- Collections and sub-collections (max depth 3); a note can belong to **multiple collections**.
- Default collections (rename allowed, delete not): Inbox, Ideas (status idea, want, doing, done), Shopping (checklist, with Grocery and Online sub-collections), Art (series, films, music, books; **no rating in the MVP**).
- **People are collections** (`model = 'person'`). Creating a person is giving a name. **Field suggestions** (birthday, favorite color, pets, address, clothing size, favorite series...) appear as a dismissible invite card, one question at a time with "skip". Never mandatory, only filled fields are shown, suggestions are editable. Also suggested in context ("Save her birthday?").
- **Sections** inside a person (Gifts, Bills to pay, custom) are sub-collections.
- **Tags:** user-created (name, color, optional emoji), many per person or collection, created inline, used as filters in Browse, People.
- Links and backlinks between notes; a note that mentions a known person shows up on that person's page.
- **Automatic views** instead of folders: This week, With date, About people, Lists, Links.
- **Fuzzy search** (typo tolerant) over title, content and fields, offline.
- **Auto-archive:** notes untouched for 30 days (configurable) leave the Inbox list but stay in search, links and "remember this?".
- Optional review of 5 notes at a time (swipe: archive, move, link).
- Pinned collections at the top of Browse.

### Priority

- Three levels: **Important**, **Normal** (default), **Can wait**. Tap the chip for Important; long-press for all three.
- Collections can have a default priority.
- Notes with dates escalate as the deadline approaches (setting, on by default).
- Visual levels: **now** (1 item max), **attention** (up to 3, overflow "+2 more"), **calm** (everything else).

### Scheduling

- Repeat: daily, weekly on chosen days, monthly on a chosen day, yearly, custom (every N weeks, last Friday of the month...). Optional end (until a date or a count).
- "Every 31st" falls on the last day of shorter months.
- **Each occurrence is tracked separately:** paying October does not mark November; skip or snooze one occurrence without touching the series.
- Multiple reminders per event. Travel time creates a "time to leave" reminder. "Nag until done" option.
- Birthdays generated from a person's date field, updated when the field changes.
- Visible countdown for the next commitment.

### Notifications (local, scheduled on the device)

- On or off per type: commitment, bill, birthday, "remember this?".
- Default offsets per type, editable per item. Insistence: once or until done (with interval). Quiet hours (optional exception for Important). Daily limit for "remember this?". Tone: discreet or prominent.
- Respects the iOS limit of 64 pending local notifications with a rolling window.

### Wellbeing and extras

- Mood of the day: one-tap 1 to 5 check-in with an optional note, monthly calendar. **Never sent to any AI provider.**
- "Hard day" mode: **optional, off by default**; opens comfort collections as cards.
- "Remember this?": resurfaces notes from collections marked for resurfacing.
- Biometric lock for collections and people marked as locked.
- Markdown export and import (Obsidian compatible, attachments in `attachments/`).

### Personalization

- One rec.to theme in light, dark or auto ([themes](../design/themes.md), [ADR 0031](../adr/0031-single-recto-theme.md)), text size (small, default, large), density, reduce motion, high contrast toggle, readable font toggle (Atkinson Hyperlegible).
- Manual ordering of items.

### Platform

- iOS, Android and web from one Expo codebase. Fully usable offline.
- UI in English and Brazilian Portuguese.

## Out of the MVP

No code, tables, columns or flags for any of these:

AI capture from screenshots (bill and event extraction, bring your own key) · rating 1 to 5 · daily summary notification · routines · spaced-repetition resurfacing · share from other apps · semantic search (pgvector) · home screen widget · persistent Android notification · Google sign-in · instance admin role · Postgres row level security · metrics, tracing, Sentry or GlitchTip · Storybook · pet model (documentation example only) · user-defined collection models · LGPD and privacy tooling (policy; account deletion itself came in on 2026-12-04 for the App Store) · app store publishing.
