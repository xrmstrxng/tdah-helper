# 0015. Four themes with typography, textures and motion

- Status: Superseded by [0031](0031-single-recto-theme.md)
- Date: 2026-10-14

## Context

The app should be something people are proud to show, not a generic UI, while staying accessible.

## Options considered

- **Four themes (Minimal, Ocean, Editorial, Red Wine), each light and dark, with high contrast and readable font as toggles** (chosen).
- One neutral theme: fails the "proud to show" goal.
- User-built themes: hard to keep accessible.

## Decision

Typography is the main element. Palettes are tokens in `packages/ui`, checked by an automated WCAG AA test. Textures generated with Skia and cached; motion with Reanimated and Moti; everything works with reduce motion. See [themes](../design/themes.md).

## Consequences

- Several font families to load; each is loaded per weight.
- Phase 0 wires only Minimal; the rest arrive in Phase 6.
