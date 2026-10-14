# Phase 6: Themes and motion

## Goal

The app looks and feels like EchoDump.

## In scope

- Ocean, Editorial and Red Wine themes (fonts, palettes, light and dark) wired into the app.
- High contrast and readable font toggles on top of every theme.
- Collection color blocks (`collection.*` tokens).
- Skia textures, generated once and cached.
- Reanimated and Moti reveals and transitions.
- expo-blur headers, haptics.
- Per-theme echo animation on save.
- Reduce motion support.
- Lazy Skia on web.

## Out of scope

User-built themes, constantly animated backgrounds.

## Tasks

- [ ] Fonts for all themes (verify `@expo-google-fonts` availability, bundle OFL files otherwise)
- [ ] Theme switching with high contrast and readable font
- [ ] Collection color blocks
- [ ] Skia textures with caching
- [ ] Reveals and transitions
- [ ] Blur headers and haptics
- [ ] Echo animation per theme
- [ ] Reduce motion
- [ ] Lazy Skia on web
- [ ] Docs audit and review summary

## Acceptance criteria

- Switching theme updates every screen without restarting.
- The contrast test passes for all combinations with high contrast on and off.
- With reduce motion on, no animation runs and everything still works.
- Textures are not re-rendered per frame (documented profiling check).
- On web, the first screen renders before Skia loads.

## Progress log

_No entries yet._

## Review summary

_Filled at the end of the phase._
