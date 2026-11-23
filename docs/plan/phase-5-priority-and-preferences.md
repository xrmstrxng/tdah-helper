# Phase 5: Priority and preferences

## Goal

What matters stands out; the user controls notifications and appearance.

## Decisions taken before coding (maintainer, 2026-11-23)

1. **Escalation thresholds** as proposed in [priority](../domain/priority.md) rule 6: `low` becomes `normal` 3 days before, `normal` becomes `high` 1 day before, overdue shows as overdue.
2. **Home summary** stays, optional and off by default, under the greeting of the rec.to Home.
3. **Preferences** offer only what works now: appearance (auto, light, dark), text size, density, reduce motion, locale and auto-archive days. There is no theme choice (one rec.to theme, ADR 0031); high contrast and readable font arrive with Phase 6.
4. **Snooze** moves an occurrence to the same time tomorrow, not 24 hours from the tap (changes scheduling rule 20; Phase 4 open question 2).

## In scope

- Priority chip (tap for Important, long-press for the three options).
- Default priority per collection.
- Escalation by deadline (setting).
- Highlight budget (1 now, 3 attention, "+N more").
- Optional home summary (max 3, hidden by default and when empty).
- `user_preferences` and `notification_settings` tables.
- Preferences screen: appearance, text size, density, reduce motion, locale, auto-archive days.
- Notification settings per type: offsets, insistence, quiet hours with the Important exception, daily limit, tone.
- Snooze to the same time tomorrow.

## Out of scope

Theme choice, high contrast and readable font (Phase 6), motion (Phase 6), daily summary notification.

## Tasks

- [x] Escalation and highlight budget in `core`
- [x] Priority chip and collection default priority
- [x] Highlight levels in lists
- [x] Optional home summary
- [x] Preferences tables and sync
- [x] Preferences screen
- [x] Notification settings per type and quiet hours
- [x] Snooze to the same time tomorrow
- [ ] Docs audit and review summary

## Acceptance criteria

- `core` tests for escalation and the highlight budget.
- Quiet hours suppress non-Important notifications in the window.
- The home summary is hidden by default and when nothing is due.
- All settings persist and sync to another device.
- Snoozing an occurrence brings it back at the same local time the next day.

## Progress log

- 2026-11-23: the maintainer approved Phase 4b and confirmed the four decisions above. Phase 4 itself is still formally in review.
- 2026-11-23: escalation and the highlight budget are pure functions in `core`. Only Important or overdue items are highlighted, so a calm list stays calm (new priority rule 12).
- 2026-11-23: the priority chip sits on the note page (tap for Important, tap again for Normal, press and hold for all three). A collection's options set the priority new notes start with; with several collections the highest wins (`calculateCreationPriority` in `core`).
- 2026-11-23: highlight levels are applied where items have dates, the Today part of Echoes: one strong card, up to three rows with a wine edge and a reason in words ("Important" or "Overdue"), "+N more important", then calm rows. Note lists (Inbox, collections) have no dates to escalate and stay calm; the old "Still open" group is folded into Today, ranked first.
- 2026-11-23: `user_preferences` (one row per user) and `notification_settings` (one row per user and type) sync like other tables, with the new [preferences rules](../domain/preferences.md). No row means defaults, so nothing is created at sign-up. Done before the Home summary, which needs a preference. `NotificationType` moved from `core` to `contracts`, where types belong.
- 2026-11-23: the optional Home summary sits under the greeting: today's highlighted items (now and attention), at most three, hidden when off (the default) or empty. From now on checks run only when the maintainer asks (workflow rule 2).
- 2026-11-23: the Preferences screen (Spaces, More) changes appearance, text size (scales every `Text`), list density (note and echo rows), reduce motion (stored for Phase 6), language, the Home summary, escalation and archive days; each applies at once through `PreferencesProvider` at the root. Not run: lint, typecheck, tests.
- 2026-11-23: notification settings per type (on or off, when, once or until done, the birthday time) and quiet hours with the Important exception, applied by the pure notification plan in `core`. Bills are told apart by their collection's default priority (reminders rule 26). Tone is stored but not offered: the notification adapter does not apply it yet. The "Paid" button for bills is not built. Not run: lint, typecheck, tests.
- 2026-11-23: snooze now brings an occurrence back at its own time tomorrow (scheduling rule 20), from Echoes, the note page and the notification button. Not run: lint, typecheck, tests.

## Review summary

_Filled at the end of the phase._
