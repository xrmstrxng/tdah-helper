# Phase 4: Scheduling

## Goal

Commitments, repetition, reminders and Today.

## In scope

- `events`, `event_occurrences` and `reminders` tables.
- Date chips and natural language date parsing (en and pt) pre-filling the chips.
- Recurrence options (daily, weekly, monthly, yearly, custom; end conditions).
- Per-occurrence done, snooze and skip.
- Birthdays from person date fields.
- Travel time and the time to leave reminder.
- Nag until done.
- Local notification scheduler with a rolling window (iOS limit of 64), recomputed on open and on background.
- Notification actions: Done or Paid, Snooze 1 day, open the note.
- Today view.
- Countdown for the next commitment.

## Out of scope

Priority escalation and notification settings screens (Phase 5), server push, daily summary.

## Tasks

- [x] Tables and migrations
- [x] Recurrence expansion and occurrence rules in `core`
- [x] Date parsing in `core` and date chips
- [x] Recurrence picker
- [x] Per-occurrence done, snooze and skip
- [x] Birthdays from person fields
- [x] Travel time and leave-time reminders
- [x] Reminder schedule and rolling window in `core`
- [x] Notification adapter and actions
- [x] Today view and countdown
- [x] Docs audit and review summary

## Acceptance criteria

`core` tests:

- "Every 31st" falls on Feb 28 or 29.
- Marking October done does not affect November.
- Skipping one occurrence keeps the series.
- The window never schedules more than the limit.
- Leave time equals start minus travel minus offset.
- "friday 3pm" and "sexta 15h" parse correctly given an injected now and timezone.
- Changing a person's birthday updates the yearly event.

Manual (documented): reminders scheduled offline fire without connectivity.

## Progress log

- **2026-10-16**: Phase started after Phase 3 approval. Chose to write recurrence, date parsing and timezone math in `core` instead of `rrule`, `chrono-node` and a timezone library ([ADR 0029](../adr/0029-own-recurrence-and-date-parsing-in-core.md)). Checked `expo-notifications` 57.0.23 in its bundled types: date triggers, categories with actions, the response listener ([ADR 0030](../adr/0030-local-notifications-with-expo-notifications.md)).
- **2026-10-16**: Tables, upload rules and streams; recurrence and occurrence rules; date chips; repetition picker; done, snooze and skip; birthdays; travel and reminders; the notification plan and adapter; Today.
- **2026-10-16**: Browser test extended with 5 Phase 4 steps. It found a capture opened from a link that could not go back, and an "Offline" label flashing on every reopen; both fixed.

## Review summary

### What was built

- **Server:** `events`, `event_occurrences` and `reminders` tables, synced to devices; upload rules for ownership, repetition rules (`INVALID_RECURRENCE_RULE`), occurrence days (`OCCURRENCE_NOT_IN_SERIES`, in the user's timezone) and duplicate occurrence rows; the Trash purge covers them. Upload handlers per table and Trash purgers per module are now wired in one place each.
- **Core:** timezone math with `Intl`; the RRULE subset; occurrence expansion with the day 31 rule; per-occurrence state; dates in plain words in English and Portuguese; birthday events from person fields; reminder and leave times; the notification plan under the iOS limit; Today and the countdown.
- **App:** date chips on capture (pre-filled from typed words, one-tap undo) and on the note page; repetition presets and a custom form; Done, Snooze 1 day and Skip per occurrence; place, travel time, reminder offsets and "keep reminding until done"; yearly birthday events kept in step with the person's field; local notifications with Done and Snooze actions, recomputed on open and background; the Today view with overdue items and a countdown.
- **Tests:** API 92, app 104, contracts 19, core 99, ui 74, plus `pnpm e2e:web`: 8 Phase 2, 7 Phase 3 and 5 Phase 4 steps against the real stack, passing in sequence.

### Acceptance criteria

| Criterion                                                                      | Result                                                                                                                      | Where                                                                           |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| "Every 31st" falls on Feb 28 or 29                                             | Pass                                                                                                                        | `core` `occurrences.test.ts`                                                    |
| Marking October done does not affect November                                  | Pass                                                                                                                        | `occurrence-status.test.ts`; e2e "marking this one done left the next one open" |
| Skipping one occurrence keeps the series                                       | Pass                                                                                                                        | `occurrence-status.test.ts`                                                     |
| The window never schedules more than the limit                                 | Pass                                                                                                                        | `notification-plan.test.ts`                                                     |
| Leave time equals start minus travel minus offset                              | Pass                                                                                                                        | `reminder-times.test.ts`                                                        |
| "friday 3pm" and "sexta 15h" parse correctly with an injected now and timezone | Pass                                                                                                                        | `parse-date.test.ts`; e2e step 1                                                |
| Changing a person's birthday updates the yearly event                          | Pass                                                                                                                        | `field-events.test.ts`; e2e step 4                                              |
| Manual: reminders scheduled offline fire without connectivity                  | **Not verified**: needs a phone with a development build. Steps in [testing](../guides/testing.md#reminders-offline-manual) |                                                                                 |

### How to try it

```sh
docker compose -f infra/docker-compose.yml up -d --build
pnpm --filter @echodump/mobile web     # http://localhost:8081
pnpm e2e:web                           # with the dev server running
```

Notifications need a phone: browsers cannot schedule them, and Expo Go keeps data in memory only.

### Deviations from the plan

- **No libraries for recurrence, date parsing or timezones** ([ADR 0029](../adr/0029-own-recurrence-and-date-parsing-in-core.md)): the day 31 rule contradicts RFC 5545 expansion, and Portuguese phrases needed custom parsing anyway.
- **Defaults that Phase 5 settings will replace,** recorded as rules: reminded 1 hour before (birthdays at 9:00 on the day), nag every 30 minutes, snooze 24 hours, 30-day window (scheduling rules 17 to 24, reminders rules 19 to 24).
- **"Paid" instead of "Done" for bills** waits for Phase 5, where a bill is told apart by its collection's priority.
- **Date picking** uses chips and typed words, not a native calendar picker: no new native module, and typing "20/10" is as fast.

### Found and fixed during the phase

- A capture opened straight from a link (as the back-tap shortcut would) could not finish: there was no screen to go back to. It now goes Home.
- "Offline" flashed for a moment on every reopen while the connection came back; it now needs 5 seconds of real disconnection.
- The error catalog page still listed the Phase 3 codes as planned; it now lists Phase 3 and Phase 4 codes.

### Not verified on this machine

- iOS and Android, including notifications, their action buttons and the offline reminder check above.

### Open questions for the maintainer

1. Are 1 hour before (commitments) and 9:00 on the day (birthdays and all-day items) good defaults until the settings screen exists?
2. Should "Snooze 1 day" mean 24 hours from now (current) or the same time tomorrow for the occurrence?
3. Still open from Phase 2: iPhone development build (EAS plus an Apple Developer account) or Android first. Notifications are the first feature that cannot be tried without one.
