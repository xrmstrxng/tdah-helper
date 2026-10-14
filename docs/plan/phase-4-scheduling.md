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

- [ ] Tables and migrations
- [ ] Recurrence expansion and occurrence rules in `core`
- [ ] Date parsing in `core` and date chips
- [ ] Recurrence picker
- [ ] Per-occurrence done, snooze and skip
- [ ] Birthdays from person fields
- [ ] Travel time and leave-time reminders
- [ ] Reminder schedule and rolling window in `core`
- [ ] Notification adapter and actions
- [ ] Today view and countdown
- [ ] Docs audit and review summary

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

_No entries yet._

## Review summary

_Filled at the end of the phase._
