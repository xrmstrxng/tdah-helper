# Phase 5: Priority and preferences

## Goal

What matters stands out; the user controls notifications and appearance.

## In scope

- Priority chip (tap for Important, long-press for the three options).
- Default priority per collection.
- Escalation by deadline (setting; confirm the thresholds proposed in [priority](../domain/priority.md) rule 6).
- Highlight budget (1 now, 3 attention, "+N more").
- Optional home summary (max 3, hidden when empty).
- `user_preferences` and `notification_settings` tables.
- Preferences screen: appearance, theme, text size, density, reduce motion, high contrast, readable font, locale, auto-archive days.
- Notification settings per type: offsets, insistence, quiet hours with the Important exception, daily limit, tone.

## Out of scope

New themes and motion (Phase 6), daily summary notification.

## Tasks

- [ ] Escalation and highlight budget in `core`
- [ ] Priority chip and collection default priority
- [ ] Highlight levels in lists
- [ ] Optional home summary
- [ ] Preferences tables and sync
- [ ] Preferences screen
- [ ] Notification settings per type and quiet hours
- [ ] Docs audit and review summary

## Acceptance criteria

- `core` tests for escalation and the highlight budget.
- Quiet hours suppress non-Important notifications in the window.
- The home summary is hidden by default and when nothing is due.
- All settings persist and sync to another device.

## Progress log

_No entries yet._

## Review summary

_Filled at the end of the phase._
