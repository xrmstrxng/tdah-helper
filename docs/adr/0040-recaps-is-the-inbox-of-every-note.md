# 0040. Recaps is the inbox of every note, with search, filters and an order

- Status: Accepted
- Date: 2026-11-25
- Supersedes in part: [0039](0039-home-header-with-search-and-todays-recaps.md) (what the Recaps tab shows)

## Context

With today's recaps on Home (ADR 0039), the Recaps tab repeated them: the same two overdue items at the top of both tabs. The maintainer asked for Recaps to be "very general": every note, with the due flags as the only alerts, the search with its filters, and an order to see the next commitments or the important notes when wanted. They also asked for priority to be settable while writing, so a note can be Important with no date, like a general inbox.

## Decision

- **Recaps** (`/today`) is the inbox: the title, the search box, the filter chips (notes and collections rule 43), the order chips **Recent**, **Upcoming** and **Priority** (rule 44), then every live note (archived ones included, newest touched first by default) with its date or when it was written, and the due flag on the ones overdue or due today (scheduling rule 29). No agenda groups, no countdown: what is due today is on Home.
- **Home** keeps the stream and "Next recaps", and gains the countdown to the next commitment (scheduling rule 16), which left Recaps.
- **Priority at capture** (priority rule 13): the three levels under the capture options, none picked until a tap; the collection default still applies when nothing is picked.
- `TodayScreen`, `EchoGroup` and the "Recent" list are removed; `InboxScreen`, `InboxList` and `SortChips` replace them. The web rail still lists what comes back today.

## Consequences

- Scheduling rule 26 now describes Home's "Next recaps" and the Upcoming order of the inbox, not a separate agenda screen. "Scheduled" and "Later, picked for you" are no longer groups; a "later" note is just a dated note.
- The browser end-to-end test marks the bill done from Home.
- The glossary, user flows, `AGENTS.md` and the architecture overview change in the same commit.
