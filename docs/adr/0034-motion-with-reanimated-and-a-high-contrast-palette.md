# 0034. Motion with Reanimated alone and high contrast as a second palette

- Status: Accepted
- Date: 2026-11-24

## Context

ADR 0015 planned Reanimated plus Moti for motion and a high contrast toggle "on top of any theme". ADR 0031 kept one theme but did not say how motion or high contrast would be built. In Phase 6 a red light enough for 7:1 on black reads as pink.

## Options considered

- **Reanimated layout animations only; high contrast as a second palette where every text pair reaches 7:1** (chosen).
- Add Moti: one more dependency for enter and exit animations Reanimated already has.
- High contrast as a filter on the normal palette: cannot guarantee 7:1 for every pair.

## Decision

Motion uses Reanimated 4 layout animations (fade and linear transition), expo-blur for the floating phone tab bar and expo-haptics for two confirmations. Reduce motion is on when the app preference or the system setting is on, and travels in the theme. High contrast is `highContrastPalettes` in `packages/ui`, checked at 7:1 (WCAG AAA) by the contrast test; in dark, accent and late text are white on a wine tint.

## Consequences

- No Moti or Skia dependency.
- In high contrast dark, the wine accent shows as a background tint, not as text color.
- Stack headers stay solid; a blurred header would need every screen to inset its content.
- Amended on 2026-11-25: the phone tab bar is solid too (the maintainer found the translucent bar unclear). expo-blur stays for the scrim behind action sheets.
- Amended on 2026-11-26: the micro-interactions of the Phase 7 review (struck-through Done, mood ripple, springing sheets, filling chips, blinking dot, turning magnifier, save glow; the tab slide was tried and removed the same day) are all Reanimated shared values or layout animations, and all skip when reduce motion is on.
