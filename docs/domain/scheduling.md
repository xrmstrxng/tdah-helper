# Scheduling

## Commitments

1. A commitment is a note with an event. There is no choice between "note" and "event" before writing.
2. An event has `starts_at` (or a date with `all_day`), and optionally `rrule`, `location`, `travel_minutes` and `nag_until_done`.
3. Dates typed in the note ("sexta 15h", "friday 3pm") are parsed on the device and pre-fill the date chips. The user can undo the pre-fill with one tap. Parsing takes the locale, `now` and the timezone as parameters.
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
12. A non-repeating event uses `events.done_at` instead of occurrence rows.

## Birthdays

13. A person field whose suggestion has `creates_event = true` (for example `birthday`) creates a yearly all-day event with `source = 'person_field'`, `collection_id` set to the person and `source_field` set to the field key.
14. Changing the field updates the event. Clearing the field soft-deletes the event.
15. A birthday on February 29 falls on February 28 in years without that day.

## Countdown

16. The next upcoming commitment shows a countdown ("in 2 h 15 min"). With travel time, the countdown is to the time to leave (see [reminders](reminders.md) rule 4).
