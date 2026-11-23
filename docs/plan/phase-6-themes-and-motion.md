# Phase 6: Themes and motion

## Goal

The app moves calmly and stays readable for everyone. The single rec.to theme replaced the four themes of ADR 0015 in Phase 4b ([ADR 0031](../adr/0031-single-recto-theme.md)), so this phase is about motion and accessibility, not new looks.

## In scope

- High contrast and readable font toggles on top of the rec.to theme, light and dark.
- Reanimated reveals and transitions (Moti was dropped: Reanimated layout animations cover it).
- expo-blur headers, haptics.
- One save echo: the accent dot pulses once when a note is saved.
- Reduce motion support.

## Out of scope

Other themes, textures, collection color blocks (retired with the four themes), user-built themes, constantly animated backgrounds.

## Tasks

- [x] High contrast and readable font toggles
- [x] Reveals and transitions
- [x] Blur headers and haptics
- [x] Save echo (the dot pulses once)
- [x] Reduce motion
- [ ] Docs audit and review summary

## Acceptance criteria

- The contrast test passes for light and dark, with high contrast on and off.
- With reduce motion on, no animation runs and everything still works.
- The save echo runs once per save and never loops.

## Progress log

- 2026-11-20: scope reduced by Phase 4b and ADR 0031: the four themes, fonts per theme, Skia textures, lazy Skia on web and collection color blocks are gone.
- 2026-11-23: Phase 5 approved; this phase started on `feat/phase-6-themes-and-motion`, branched from the Phase 5 branch.
- 2026-11-23: high contrast is a second palette where every text pair reaches 7:1; the contrast test checks it. In dark, accent and late text are white on a wine tint, because a red light enough for 7:1 on black reads as pink. Migration 0009 adds `high_contrast` and `readable_font` to `user_preferences`.
- 2026-11-23: the readable font is Atkinson Hyperlegible (Bold for display, titles and strong text, Regular for body); dates keep Geist Mono so they still line up.
- 2026-11-23: reduce motion is on when the preference or the system setting is on. It travels in the theme (`reduceMotion`), so components skip their animations and stack screens appear without sliding.
- 2026-11-23: reveals are Reanimated layout animations: note rows, Recaps rows and Profile sections fade in and out and slide into place. Moti was not added.
- 2026-11-23: the phone tab bar floats over the tabs with an expo-blur background; tabs leave room for it at the end of their scroll views. High contrast keeps the bar solid. Stack headers stay solid: a transparent header would need every screen to inset its content, which cannot be checked without a device. Haptics: a light tap on the record button, a success tap on "Já fiz"; none on web.
- 2026-11-23: the save echo is the record button's dot: it grows and comes back once after each saved note, never looping, and not at all with reduce motion.

## Review summary

_Filled at the end of the phase._
