# Design principles

## Direction

Editorial, modern, sophisticated and creative: something people with ADHD are **proud to show their friends**. It must **not** look like a generic AI-generated UI (default system font, pastel chips, rounded cards everywhere). **Typography is the main visual element.** The capture screen is a free space with no barriers.

## Visual hierarchy (all themes)

- Three highlight levels ([priority](../domain/priority.md) rules 8 to 11):
  - **now**: strong color, big card, at most 1 item.
  - **attention**: up to 3 items, overflow shown as "+N more".
  - **calm**: plain text, no box.
- Show context, not just titles: "Ana's birthday in 3 days · 4 gift ideas saved".
- Collections appear as **solid color blocks** (Pantone swatch style), not pastel chips.

## Anti-habituation

Important things must not become wallpaper.

- Escalation by deadline instead of permanent urgency.
- Ask for a tap ("Done", "Seen", "Snooze") so attention is an action, not a passive glance.
- Items ignored repeatedly change shape (neutral tone, a gentle "still relevant?"), never a nagging red.
- "Remember this?" rotates content.

## Accessibility

- **WCAG AA** contrast minimum (4.5:1 for text). An automated test checks every text color pair of every theme and appearance ([themes](themes.md)).
- **Color is never the only signal**: icon, text or position too. Overdue uses an icon and text, not only red.
- High contrast is a toggle that works on top of any theme. The readable font toggle swaps body text to Atkinson Hyperlegible.
- Respect the system "reduce motion" setting and the app setting: everything works without animation.
- Text scales with the system font size (capped at 2x so layouts stay usable).
- Every interactive element has an accessibility role, label and, when the result is not obvious, a hint.

## Calm by default

- Home has only two actions. The home summary, hard day mode and comfort collections are off by default.
- No modals for offline state, sync status or suggestions. Suggestions vanish if ignored.
- Animate only what changed or needs attention. No constantly moving backgrounds.
