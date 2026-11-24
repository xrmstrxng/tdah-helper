# Reminders and notifications

## Reminders

1. A reminder is an offset in minutes before an event (`reminders.offset_minutes`). An event can have several.
2. Each notification type (`commitment`, `bill`, `birthday`, `resurfacing`) has default offsets in `notification_settings`. A new event gets its type's defaults; the user can edit them per event.
3. Reminders fire per occurrence. A done or skipped occurrence fires nothing; a snoozed one fires at `snoozed_until`.
4. **Time to leave:** with `travel_minutes`, the time to leave is `starts_at - travel_minutes`, and each reminder fires at `time to leave - offset`.
5. **Nag until done:** with `nag_until_done` (or the type's insistence set to `until_done`), the notification repeats every `repeat_every_minutes` until the occurrence is marked done, snoozed or skipped.

## Notification actions

6. A notification offers actions without opening the app: "Done" (or "Paid" for bills), "Snooze 1 day", and tapping opens the note directly.
7. Actions write to the local database like any other change and sync later.

## User controls

8. Each type can be turned on or off.
9. **Quiet hours** (`quiet_start` to `quiet_end`, in local time) suppress notifications in that window. With `quiet_allows_important`, Important items still notify. Suppressed notifications are moved to the end of the quiet window, not dropped.
10. **Resurfacing daily limit:** at most `resurfacing_daily_limit` "remember this?" notifications per local day.
11. Tone is discreet or prominent per type.

## Scheduling on the device

12. Notifications are **local**: scheduled on the device, so they fire without connectivity.
13. iOS allows at most **64 pending local notifications**. The scheduler keeps a **rolling window**: it schedules only the soonest notifications up to the limit (with a safety margin) and recomputes the window when the app opens or goes to the background.
14. The scheduling function in `core` is pure: it takes events, settings, `now` and the timezone and returns the list to schedule. The platform adapter only applies the list.
15. Notification texts are built on the device in the current locale.

## Resurfacing ("remember this?")

16. Only notes from collections marked `resurfacing` (the collection's options: "Bring notes back") are resurfaced. Archived notes are included. Each day, up to the daily limit (rule 10, default 1, 0 turns it off) come back: as a "Remember this?" notification at the type's time of day (several in a day come three hours apart) and as a "Remember this?" section on Home, which shows the same notes, so the web has it too.
17. Resurfacing rotates content: the pool is walked in a fixed order day after day, so every note comes back before any repeats. The day's pick depends only on the pool and the day, never on what was tapped.
18. Spaced repetition is out of the MVP.

## Added in Phase 4

Numbered after the rules above so existing references stay valid.

19. Until notification settings exist (Phase 5), a new commitment is reminded 1 hour before and a birthday on the morning of the day; bills are told apart from other commitments in Phase 5.
20. An all-day event has no time: its reminders count back from 9:00 on its day.
21. "Nag until done" repeats every 30 minutes from the time to leave (or the start), scheduling the next 8 repeats at a time.
22. The rolling window looks 30 days ahead and keeps 4 places free under the iOS limit.
23. The browser cannot schedule local notifications: on web, reminders show only in Today.
24. Done and Snooze from a notification work while the app runs or sleeps in the background; if the system had closed the app, the press may not reach it and the occurrence stays open (see [ADR 0030](../adr/0030-local-notifications-with-expo-notifications.md)).

## Added in Phase 5

25. Notification settings exist now ([preferences](preferences.md) rule 2); rule 19's defaults are what a type starts with. Changing a type's offsets applies to events created afterwards; events already made keep their reminders.
26. A note's event is a **bill** when the note is in a collection whose default priority is Important (glossary); otherwise it is a commitment. The "Paid" label on the notification button is not built yet: bills show "Done".
27. Quiet hours (rule 9) move a notification to the end of the window; several moved to the same moment for the same occurrence become one. A note whose stored priority is Important is exempt when `quiet_allows_important` is on.
