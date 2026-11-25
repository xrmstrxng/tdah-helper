# 0037. Home without a greeting, and a navy accent

- Status: Accepted; the Home order is superseded by [0038](0038-home-is-the-agenda-recaps-the-stream.md)
- Date: 2026-11-25
- Supersedes in part: [0032](0032-product-name-recto-and-home.md) (the Home order) and [0031](0031-single-recto-theme.md) (the accent color)

## Context

Testing Phase 7 on the phone, the maintainer found Home too full: a date line, the mood faces, a greeting in the display font, the dump bar, the count of recaps coming back, "Remember this?" and the recent notes. They also found the wine accent misleading: red reads as an error, a warning or something overdue, so a wine record button, recap dot and "coming back today" line looked like problems. They asked for a navy blue instead. The old EchoDump identity was blue (`#1B2F86`), so the color is not new to the product.

## Decision

- Home shows, in order: the mood faces, centered, with "See the month" and (with hard day mode on) "Hard day?" centered under them; one main card, "Remember this?", only when a collection brings notes back today; the optional summary; the dump bar; the count of recaps coming back today (hidden when none); the recent notes. There is no date line and no greeting. The `greeting` strings and `getGreetingKey` are removed.
- The accent (`now`, `onNow`, `attBg`, `att`) is navy: `#1B2F6E` in light, `#2E4FA3` in dark (the light navy all but disappears on black). The recap dot, logo dot, primary Save, selected options and accent text follow, because they use the tokens.
- The record button keeps the wine, in a token of its own (`record`): the maintainer asked for it the same day, as the app's mark.
- Wine stays for `late` and `lateBg`, the record button and the last mood step. Red now means late, rough, an error or "record", nothing else.
- High contrast uses the same navies with white text in dark, as it did with the wine (ADR 0034).

## Consequences

- The logo dot and the app icon change color. The icon assets in `apps/mobile/assets` still carry the wine dot and are regenerated separately.
- `docs/design/themes.md`, `AGENTS.md` and the contrast test values change in the same commit. Every text pair keeps at least 4.5:1 (7:1 in high contrast); the navy pairs are higher than the wine ones were.
- The mood scale is unchanged: its last step is now described as the `late` wine rather than the accent.
