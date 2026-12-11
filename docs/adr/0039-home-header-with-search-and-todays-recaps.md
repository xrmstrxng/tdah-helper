# 0039. A Home header with search, today's recaps on Home, all recaps on the Recaps tab

- Status: Accepted; what the Recaps tab shows is superseded by [0040](0040-recaps-is-the-inbox-of-every-note.md)
- Date: 2026-11-25
- Supersedes in part: [0038](0038-home-is-the-agenda-recaps-the-stream.md) (what each tab shows), [0037](0037-home-without-greeting-and-a-navy-accent.md) (the logo dot)

## Context

ADR 0038 swapped the two tabs whole. Seeing it, the maintainer wanted something in between: the stream (mood, "Remember this?", dump bar) stays on Home, but the bottom of Home shows only today's recaps, not every one; the Recaps tab holds all of them. They also asked for a Home header: the logo at the left with its dot back in wine ("like a camera's recording light"), the motto in the middle with its "rec" in red, a magnifier at the right that opens a search bar in place (like Twitter), and a line separating the header from the rest.

## Decision

- **The header** (amended the same day: on every tab, not only Home): the logo symbol, the motto "Record now, recap later" with each "rec" in the `late` wine, and the magnifier; a hairline under it. The magnifier opens the search pane over the current tab (the box focused, then the matching notes); closing it brings the tab back as it was. Each tab's title comes right under the header.
- **Home** (`/`): the mood faces centered, the "Remember this?" card, the optional summary, the dump bar, and **today's recaps**: what slipped and what is due today, with Done and Postpone (`DueToday`). Nothing coming back later.
- **Recaps** (`/today`): every recap (the countdown, Today, Scheduled, "Later, picked for you"; scheduling rule 26), then the recent notes with their due flags (rule 29). Amended the same day: under its title, a search box with filter chips (person, place, tag, days, status; notes and collections rule 43), next to the header's quick search.
- The logo dot uses the `record` token again (wine), like the record button. The navy accent keeps the recap dots, selected options, the primary Save and accent text.
- The motto in the header is brand copy, the same in both languages and not the translated tagline. The product tagline in the README and vision stays "Record now. Recover later." until the maintainer decides to change it.

## Consequences

- "N recaps today" on the stream is gone: Home lists those items itself.
- The browser end-to-end tests search through the header's magnifier.
- Scheduling rule 26, the glossary, the user flows, `AGENTS.md` and `docs/design/themes.md` (the logo dot) change in the same commit.
