# 0038. Home is the agenda, Recaps the stream with search

- Status: Superseded in part by [0039](0039-home-header-with-search-and-todays-recaps.md)
- Date: 2026-11-25
- Supersedes in part: [0037](0037-home-without-greeting-and-a-navy-accent.md) and [0032](0032-product-name-recto-and-home.md) (what each tab shows)

## Context

After the Home of ADR 0037 (mood, "Remember this?", dump bar, recent notes) the maintainer still found it too general, while the Recaps tab, the agenda of what is late, due today and coming back, read as the urgent view they want to open the app on. They asked to swap the two, keeping the search on Recaps, and for a header with the logo and the name.

## Decision

- **Home** (`/`) is the agenda: the brand header (logo lockup), the countdown to the next commitment, Today (overdue first, through the highlight budget, with Done and Postpone), Scheduled and "Later, picked for you". It is the `TodayScreen` of the scheduling feature, with the heading composed by the route.
- **Recaps** (`/today`) is the stream: the title, the search box (typing shows matching notes instead), the mood faces centered, the "Remember this?" card, the optional summary, the dump bar, "N recaps today" (linking to Home) and the recent notes with their due flags (scheduling rule 29). The `home` feature became `stream` (`StreamScreen`).
- Route paths and tab names do not change: `/` and `/today`, "Início" and "Recaps". Capture stays one tap away through the record button on every tab and the dump bar on Recaps.
- "See the month" and "Hard day?" become small, grey, un-underlined links under the mood faces (`Button size="small"`): the underlined bold link was too loud.

## Consequences

- Scheduling rule 26, the glossary, user flows, `AGENTS.md` and the architecture overview say where the agenda lives now.
- The browser end-to-end tests open capture through the record button (`tab-record`) instead of the dump bar, which is no longer on `/`.
- The wide web right rail still lists what comes back today, now next to a Home that lists the same: it may go in a later review.
