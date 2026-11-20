# Phase 6: Themes and motion

## Goal

The app moves calmly and stays readable for everyone. The single rec.to theme replaced the four themes of ADR 0015 in Phase 4b ([ADR 0031](../adr/0031-single-recto-theme.md)), so this phase is about motion and accessibility, not new looks.

## In scope

- High contrast and readable font toggles on top of the rec.to theme, light and dark.
- Reanimated and Moti reveals and transitions.
- expo-blur headers, haptics.
- One save echo: the accent dot pulses once when a note is saved.
- Reduce motion support.

## Out of scope

Other themes, textures, collection color blocks (retired with the four themes), user-built themes, constantly animated backgrounds.

## Tasks

- [ ] High contrast and readable font toggles
- [ ] Reveals and transitions
- [ ] Blur headers and haptics
- [ ] Save echo (the dot pulses once)
- [ ] Reduce motion
- [ ] Docs audit and review summary

## Acceptance criteria

- The contrast test passes for light and dark, with high contrast on and off.
- With reduce motion on, no animation runs and everything still works.
- The save echo runs once per save and never loops.

## Progress log

- 2026-11-20: scope reduced by Phase 4b and ADR 0031: the four themes, fonts per theme, Skia textures, lazy Skia on web and collection color blocks are gone.

## Review summary

_Filled at the end of the phase._
