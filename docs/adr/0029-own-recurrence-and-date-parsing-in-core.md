# 0029. Recurrence, date parsing and timezones written in core, without libraries

- Status: Accepted
- Date: 2026-10-16

## Context

Phase 4 needs repeating events, dates typed in plain words ("sexta 15h", "friday 3pm") and date math in the user's timezone, all pure and identical on the device and the API. The usual libraries are `rrule` for RFC 5545 rules, `chrono-node` for natural language dates and `date-fns-tz` or Luxon for timezones.

## Options considered

- **A small implementation in `packages/core` of exactly what the domain asks for** (chosen).
- `rrule`: follows RFC 5545, which **skips** months without the day (a rule on the 31st has no February). Scheduling rule 7 requires the last day of the month instead, so every expansion would need a correction on top. It also has known timezone pitfalls.
- `chrono-node`: strong in English, partial in Portuguese ("sexta 15h", "amanhã às 9h" need custom parsers anyway), and its "now" and timezone handling is not the same model as ours.
- A timezone library: `Intl.DateTimeFormat` with `timeZone` already gives the wall clock of any instant, in Node and in Hermes.

## Decision

- `parseRecurrenceRule` and `formatRecurrenceRule` read and write the RRULE subset the app offers (rule 6): `FREQ` daily, weekly, monthly or yearly; `INTERVAL`; `BYDAY` (weekdays, or one position such as `-1FR` for monthly); `BYMONTHDAY`; `UNTIL` or `COUNT`. Anything else is `INVALID_RECURRENCE_RULE`.
- `listOccurrences` expands a series in local calendar days. A monthly day or a yearly February 29 that a month lacks falls on its last day (rules 7 and 15). Occurrences keep the first one's local time across daylight saving changes.
- `parseDateMention` reads relative days, weekdays, numeric dates in the language's order and times (`15h`, `3pm`, `15:30`) in English and Portuguese, with `now`, the locale and the timezone as parameters.
- `local-time.ts` converts instants and local wall times with `Intl`.

## Consequences

- The rules are tested in `core` with injected clocks, including the Phase 4 acceptance cases.
- The stored `BYMONTHDAY=31` means "the 31st or the last day" for EchoDump. Other calendar apps read it as RFC 5545 (skipping short months). An export to calendars after the MVP must write `BYMONTHDAY=28,29,30,31;BYSETPOS=-1` instead.
- Supporting a new repetition or a new date phrase means extending this code and its tests; nothing changes for free.
