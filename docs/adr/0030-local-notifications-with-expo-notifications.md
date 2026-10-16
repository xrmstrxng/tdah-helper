# 0030. Local notifications with expo-notifications, planned in core

- Status: Accepted
- Date: 2026-10-16

## Context

Reminders must fire without a connection (reminders rule 12), respect the iOS limit of 64 pending local notifications (rule 13) and offer Done and Snooze from the notification (rule 6). The app runs on iOS, Android and web.

## Options considered

- **Local notifications with `expo-notifications`, a plan computed by `core` and a thin platform adapter** (chosen).
- Server push: needs a push service and a connection at the right moment; out of the MVP.
- `notifee`: richer Android options, but a separate native module outside the Expo SDK.

## Decision

- `planNotifications` in `core` returns the soonest notifications for the next 30 days, at most 64 minus a margin of 4: one per reminder offset of each open occurrence, one at the end of a snooze, and repeats every 30 minutes for "nag until done". Done and skipped occurrences produce nothing.
- The app recomputes the plan when it opens and when it goes to the background, and replaces every pending notification with it (`notification-adapter.ts`).
- Notifications carry a category with Done and Snooze 1 day, which do not open the app; tapping opens the note or the person. Both write to the local database and sync later (rule 7).
- On web there is no adapter to schedule with: `notification-adapter.web.ts` does nothing, and Today shows what is due.

## Consequences

- Reminders keep working offline once scheduled; data changed on another device reaches the notifications at the next open or background.
- If the app was killed, iOS and Android may not deliver an action button press to it (the library documents this for actions that do not open the app). The occurrence then stays open and the next recompute keeps reminding. Background tasks to close this gap come later if testing shows the need.
- Default offsets, the 9:00 time for all-day events and the nag interval are constants in `core` until notification settings arrive in Phase 5.
