# Theme

rec.to has one theme in light and dark. Decision: [ADR 0031](../adr/0031-single-recto-theme.md), superseding ADR 0015.

Source of truth for values: [`packages/ui/src/theme/palettes.ts`](../../packages/ui/src/theme/palettes.ts). The table below mirrors it; when a value changes, change both in the same commit.

- Feel: minimal, editorial. Black, white, light greys and one navy accent. Wine is kept for what is late ([ADR 0037](../adr/0037-home-without-greeting-and-a-navy-accent.md)): the maintainer found a red accent read as a warning.
- Fonts: **Instrument Serif** (screen titles and big counts only), **Geist** (UI, body, dates and section labels). Geist Mono is loaded but no UI text uses it since the Phase 7 review: the maintainer found it heavy on date lines.
- The navy accent is rare on purpose: the echo dot, the primary Save and selected options. The record button and the logo dot keep the wine (`record`): the app's mark, like a camera's recording light (maintainer, 2026-11-25, [ADR 0039](../adr/0039-home-header-with-search-and-todays-recaps.md)). Everything else is black, white and grey.
- No textures. Save echo: the accent dot pulses once.
- Icons are Ionicons, outline weight, never emoji in the UI (maintainer, 2026-11-26): toolbars are icon only, with the label for screen readers (`IconButton`).

## Token roles

| Role              | Use                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `bg`              | Screen background                                                                                                                          |
| `surface`         | Inputs, the dump bar, cards, the wide web right rail                                                                                       |
| `text`            | Main text, and the fill of primary buttons (text on it uses `bg`)                                                                          |
| `muted`           | Secondary text, inactive tab labels, placeholders                                                                                          |
| `border`          | Hairlines and outlines (decorative, not text)                                                                                              |
| `now` / `onNow`   | Navy fill and the text on it; a step lighter in dark, where the light navy disappears. Never text: on the dark `bg` it reaches only 2.59:1 |
| `record`          | The record button's wine fill; its dot uses `onNow`. The only red that does not mean late                                                  |
| `attBg` / `att`   | Soft navy background (selected echo option, birthday card) and its text; `att` is also the accent text                                     |
| `lateBg` / `late` | Overdue and error background and its text (always with an icon or text): the `late` text tone, overdue agenda rows and the due flag        |
| `done`            | Green for what is done: the check on a done dated note, always next to its text. The handoff's grey, green since 2026-12-01                |
| `chip`            | Chip and tag background                                                                                                                    |
| `scrim`           | Behind bottom sheets; translucent, never text                                                                                              |

| Role          | Light                 | Dark                  |
| ------------- | --------------------- | --------------------- |
| bg            | `#FFFFFF`             | `#0B0B0B`             |
| surface       | `#F4F3F0`             | `#151514`             |
| text          | `#0B0B0B`             | `#F4F3F0`             |
| muted         | `#6B6A66`             | `#9A9995`             |
| border        | `#E6E5E2`             | `#262624`             |
| now / onNow   | `#1B2F6E` / `#FFFFFF` | `#2E4FA3` / `#FFFFFF` |
| record        | `#9C2440`             | `#9C2440`             |
| attBg / att   | `#E9EDF7` / `#1B2F6E` | `#121A33` / `#8FA6E8` |
| lateBg / late | `#F6EAED` / `#7E1A30` | `#1F0D11` / `#E35560` |
| done          | `#2A7349`             | `#5FBF86`             |
| chip          | `#EFEEEB`             | `#1E1E1C`             |
| scrim         | `rgba(11,11,11,0.28)` | `rgba(0,0,0,0.55)`    |

The handoff's `faint` grey (`#A3A29E` light, `#5F5E5B` dark) fails 4.5:1 as text, so it is not a token: decoration uses `border`, inactive labels and placeholders use `muted`.

## Contrast test

[`contrast.test.ts`](../../packages/ui/src/theme/contrast.test.ts) checks these pairs for both appearances and fails CI below **4.5:1**: `text` on `bg`, `surface` and `chip`; `muted` on `bg`, `surface` and `chip`; `onNow` on `now` and on `record`; `att` on `attBg`, `bg` and `surface`; `late` on `lateBg`; `done` on `bg` and `surface`. Every handoff value passed without adjustment; the green `done` (2026-12-01) was picked to pass both tests.

## High contrast

A preference (Phase 6) that swaps in a second palette, where the same pairs must reach **7:1** (WCAG AAA); the contrast test checks it too.

| Role          | Light                 | Dark                  |
| ------------- | --------------------- | --------------------- |
| bg / surface  | `#FFFFFF` / `#F2F1EE` | `#000000` / `#0F0F0E` |
| text / muted  | `#000000` / `#3A3936` | `#FFFFFF` / `#CFCECA` |
| border / chip | `#6B6A66` / `#E8E7E3` | `#8A8985` / `#1C1C1A` |
| now / onNow   | `#15255A` / `#FFFFFF` | `#2E4FA3` / `#FFFFFF` |
| record        | `#7E1A30`             | `#9C2440`             |
| attBg / att   | `#E9EDF7` / `#15255A` | `#0D1430` / `#FFFFFF` |
| lateBg / late | `#F6EAED` / `#6A1226` | `#24090F` / `#FFFFFF` |
| done          | `#1B5232`             | `#7FD8A2`             |

In dark, accent and late text are white on a navy or wine tint: a color light enough for 7:1 on black loses its hue (the wine turned pink). They stay recognizable by their tint, their dots and the words that always go with them.

## Typography

| Variant       | Font             | Size / line | Use                                          |
| ------------- | ---------------- | ----------- | -------------------------------------------- |
| `display`     | Instrument Serif | 46 / 48     | Phone screen titles                          |
| `displayWide` | Instrument Serif | 54 / 56     | Wide web screen titles                       |
| `title`       | Geist SemiBold   | 18 / 24     | Section and row titles                       |
| `body`        | Geist            | 16 / 22     | Body text                                    |
| `composer`    | Geist            | 20 / 28     | The capture text field                       |
| `caption`     | Geist            | 13 / 18     | Small text, tab labels                       |
| `label`       | Geist SemiBold   | 11 / 14     | Uppercase section labels and note meta lines |

With the readable font preference, Atkinson Hyperlegible replaces Instrument Serif and Geist (Bold for display, titles and strong text, Regular for body). Mono text keeps Geist Mono.

## Shape

`radius.control` 14 (inputs), `radius.card` 16, `radius.tile` 18, `radius.sheet` 28 (bottom sheets), `radius.pill` 999 (buttons, chips). App icon corner 22.5%.

## Logo

The symbol is a straight, right-angled "r" (a 20 by 70 stem and a 46 by 20 arm on a 100 grid) plus a round dot (radius 13, centered at 78, 72) in `record` (wine; it was navy for one review round under ADR 0037). The wordmark is "rec.to" in lowercase Geist Bold with the logo's straight r in place of the font's r: scaled to the x-height without stretching and set with the font r's side bearings. The dot is the logo's dot (the same share of the r's height), in `now`, centered on the x-height, with about the same space on both sides ("rec · to"). In the lockup the wordmark stands on the same line as the symbol's r. Letters are placed from the font's own metrics with -0.05em tracking ([`logo-wordmark.tsx`](../../packages/ui/src/atoms/logo-wordmark.tsx)). Decided by the maintainer on 2026-11-23, replacing the handoff's SemiBold wordmark with a baseline dot. In the lockup the wordmark is 0.8 times the symbol height, with a gap of 0.24 times. Mono versions are all black or all white, dot included. Never rotate, stretch, recolor the r, or put the dot in another color.

## Mood scale

The mood faces go from green to wine, best to worst ([`mood-scale.ts`](../../packages/ui/src/theme/mood-scale.ts)); the last step is the `late` wine. They are graphics, not text, so each needs 3:1 on its background. Unpicked faces are outlined in their color; the picked one is filled, with a soft halo of the same color.

| Face  | Light     | Dark      |
| ----- | --------- | --------- |
| great | `#2E7D4F` | `#5DB37E` |
| good  | `#5F8A1E` | `#9DBB5A` |
| okay  | `#A87A0A` | `#D9AE47` |
| low   | `#B9561C` | `#E08A55` |
| rough | `#9C2440` | `#E35560` |
