# Scheduling

## Commitments

1. A commitment is a note with an event. There is no choice between "note" and "event" before writing.
2. An event has `starts_at` (or a date with `all_day`), and optionally `rrule`, `location`, `travel_minutes` and `nag_until_done`.
3. Dates typed in the note ("sexta 15h", "friday 3pm", "2 de dezembro", "December 2nd", with or without a year) are parsed on the device and pre-fill the date chips. A weekday written before such a date is part of it. The user can undo the pre-fill with one tap. Parsing takes the locale, `now` and the timezone as parameters.
4. All date math happens in the user's timezone (`users.timezone`, default `America/Sao_Paulo`) and is stored in UTC.

## Recurrence

5. Recurrence is stored as an RFC 5545 `RRULE` string and validated by `core`. An invalid rule fails with `INVALID_RECURRENCE_RULE`.
6. Supported options: daily; weekly on chosen days; monthly on a chosen day; yearly; custom (every N weeks, a weekday position such as the last Friday of the month). Optional end: until a date, or a count of occurrences.
7. **Day 31 rule:** a monthly event on a day the month does not have falls on the **last day** of that month (31 becomes Feb 28 or 29, Apr 30...). Day 29 and 30 behave the same way.
8. Occurrences are **computed** from the rule by `core`. They are not stored as rows.

## Occurrences

9. Each occurrence is tracked separately. Marking one done, snoozing it or skipping it never changes another occurrence or the series. Paying October does not pay November.
10. An occurrence row (`event_occurrences`) exists only when an occurrence was marked done, snoozed or skipped. It is identified by `event_id` and `occurs_on` (unique together).
11. Marking an occurrence that the rule does not produce fails with `OCCURRENCE_NOT_IN_SERIES`.
12. A non-repeating event keeps done in `events.done_at`; its snooze (Postpone, rule 20) lives in its occurrence row like any other. Until 2026-11-25 the app wrote only `done_at` for one-off events, so postponing one changed nothing (found by the maintainer on the phone).

## Birthdays

13. A person field whose suggestion has `creates_event = true` (for example `birthday`) creates a yearly all-day event with `source = 'person_field'`, `collection_id` set to the person and `source_field` set to the field key.
14. Changing the field updates the event. Clearing the field soft-deletes the event.
15. A birthday on February 29 falls on February 28 in years without that day.

## Countdown

16. The next upcoming commitment shows a countdown ("in 2 h 15 min") at the top of Home's "Next recaps" (on the Recaps tab until [ADR 0040](../adr/0040-recaps-is-the-inbox-of-every-note.md)). With travel time, the countdown is to the time to leave (see [reminders](reminders.md) rule 4).

## Added in Phase 4

Numbered after the rules above so existing references stay valid.

17. A weekday or a time typed without a date means the next one: "8h" already past today is tomorrow, "quarta 8h" already past this Wednesday is next Wednesday. "Que vem", "próxima" and "next" always mean next week. A numeric date without a year already gone this year is next year.
18. Only the first date in the text pre-fills the chips. Undoing it keeps those words from pre-filling again in the same note.
19. Repetition is set on the note's page once it has a date.
20. **Postpone** ("Adiar") lets the user pick when the occurrence comes back: a day (Today, Tomorrow or typed words) or a day and time, never before now. A day without a time keeps the item's own time of day (an all-day item the all-day reminder hour). Until then the item leaves today and is listed under the day it comes back, on Home and in the Recaps inbox alike (the inbox row showed the original date until 2026-11-30). The Snooze button on a notification still brings it back the next day at its own time. A typed date is confirmed with Save, or by tapping how the app read it. Changed by the maintainer in the Phase 7 review (2026-11-24); before, "Later" meant "Snooze 1 day", itself changed in Phase 5 from 24 hours after the tap.
21. The occurrence a note shows, and the one its actions apply to, is the oldest still open (overdue, or back from a snooze); without one, the next ahead.
22. A date without a year (a birthday) starts its yearly series in 2000, a leap year, so February 29 stays the 29th in leap years.
23. **Today** lists everything on today's local date (done ones marked, skipped ones hidden), what is still open from the last 30 days, and a countdown to the next timed commitment of the next 30 days.
24. Adding, changing or removing a note's date, repetition, place or occurrence state touches the note ([auto-archive](auto-archive.md) rule 1).

## Added in Phase 4b

25. **Recap** on capture (formerly "Bring it back") offers four modes. "At a time" is a date as in rule 1. "Later" lets the app pick the day: an all-day event with `source = 'later'` on the local day three days ahead, reminded like any all-day item. "At a place" and "With someone" were shown as "coming soon" tiles until 2026-11-26; the sheet now shows only what works, behind the clock icon. A note may have no echo.
26. **Next recaps** on Home lists Today as in rule 23: what slipped and what is due today, under the countdown (rule 16). Those items offer Done (shown as "Feito"; it said "Já fiz" until 2026-11-25) and Postpone (rule 20), and overdue ones are marked "Overdue" in wine. What comes back later is not a list of its own since [ADR 0040](../adr/0040-recaps-is-the-inbox-of-every-note.md): the Recaps tab is the inbox of every note, and its **Upcoming** order puts dated notes first, soonest first (notes and collections rule 44). Nothing ahead of today offers actions (changed by the maintainer on 2026-11-23: "Done" on something not yet due was confusing). Before ADR 0040 the Recaps tab was the agenda, with **Scheduled** and **Later, picked for you** groups; before 2026-11-23 it was called Echoes.
27. On a note's page, Done, Snooze 1 day and Skip show only when the occurrence is due today or overdue; one still ahead shows just its date. Nothing is marked done ahead of time: a commitment that is no longer needed loses its date or goes to Trash.
28. When a date read from the note's text becomes its event on capture, the words of the date leave the text ("viajar amanhã 10h" is saved as "Viajar"), and the date is shown apart: on the note's line in Recent and under the text on its page. A date picked with the chips, or a pre-fill the user undid, leaves the text as typed. If removing the words would leave nothing, the text stays as typed (maintainer, 2026-11-23).
29. On Home, a recent note whose occurrence is overdue or due today carries a flag at the right of its row: "!" in wine when overdue, a navy dot when due today (different glyphs, so color is never the only signal). Tapping it opens a sheet over the blurred screen with the note's date and three actions: Done, Postpone (rule 20) and **Change date**, which moves the event itself to the picked moment, never before now (a day alone keeps the item's time; an all-day item stays all-day). Change date is not offered for repeating events, whose whole series would move. Asked by the maintainer on 2026-11-25: dated notes from the day before sat on Home with no sign of being late.
30. On Recaps, holding down the row of a note with an open date opens the same sheet as the flag (rule 29): Done, Postpone and Change date. Open means pending or postponed (rule 20); a postponed note counts for the day it comes back. A note still ahead shows "For" and its date instead of "Today"; its row carries no flag. Undated notes, done ones and dates past the agenda window (30 days ahead) open nothing. Asked by the maintainer on 2026-11-30.
31. A picked day (Today, Tomorrow, or words read as a day alone) offers a time afterwards: "Time" opens a field for "15h" or "9:30", and the item becomes timed at that moment on that day as soon as the time is understood (saving the note right away keeps it; Save only closes the field). The time is optional; a day alone stays all-day. Asked by the maintainer on 2026-11-30.
32. An item is overdue once its moment has passed. An all-day item is overdue from the next local day only, never during its day: "Comprar ração" for today is pending all day, and late tomorrow. Found by the maintainer on 2026-11-30: an all-day note for today showed as late from midnight.
33. On Recaps, a dated note whose occurrence is done shows a green check next to its heading (the `done` color), so a finished recap reads as finished without opening it. The check never stands alone: the date line stays. Asked by the maintainer on 2026-12-01.
