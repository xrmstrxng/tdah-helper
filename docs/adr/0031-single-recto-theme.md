# 0031. One theme for rec.to, light and dark

- Status: Accepted; the accent color is superseded by [0037](0037-home-without-greeting-and-a-navy-accent.md)
- Date: 2026-11-20
- Supersedes: [0015](0015-themes-typography-motion.md)

## Context

The product was renamed rec.to with a new identity: minimal, black and white with one wine accent. The four themes of ADR 0015 (Minimal, Ocean, Editorial, Red Wine) belong to the old identity. Phase 6 had not built them yet; only Minimal was wired.

## Options considered

- **One theme, light and dark, with high contrast and readable font kept as toggles** (chosen).
- Keep the four themes and add rec.to as a fifth: four times the fonts, textures and contrast checks for an identity the product no longer has.

## Decision

`themeNames` is `['recto']`. Fonts are Instrument Serif, Geist and Geist Mono. No Skia textures; one save echo (the accent dot pulses once). The automated WCAG AA contrast test stays. See [themes](../design/themes.md).

## Consequences

- Fewer fonts to load and no Skia dependency for textures.
- Phase 6 shrinks to motion, haptics, reduce motion and accessibility toggles.
