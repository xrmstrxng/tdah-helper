# Motion and textures

Status: textures are retired by [ADR 0031](../adr/0031-single-recto-theme.md): rec.to has no textures and one save echo (the accent dot pulses once). Motion, haptics and reduce motion below were built in Phase 6 ([ADR 0034](../adr/0034-motion-with-reanimated-and-a-high-contrast-palette.md)). The texture notes are kept for history.

## Textures

- Generated in code with **React Native Skia**: blurred mesh gradients from the theme colors plus noise or grain.
- Rendered **once** and cached as an image. Never recomputed per frame.
- On web, Skia (CanvasKit) is lazy-loaded after the first screen renders.

| Theme     | Texture                                                        |
| --------- | -------------------------------------------------------------- |
| Minimal   | Very subtle dot grid                                           |
| Ocean     | Soft blurred watercolor mesh (blues and sand) with light grain |
| Editorial | Risograph print grain                                          |
| Red Wine  | Fine velvet grain                                              |

## Motion

| Tool                    | Use                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------- |
| React Native Reanimated | Layout animations: note rows, Recaps rows and Profile sections fade in (220 ms) and out (160 ms) and slide into place |
| expo-blur               | The floating phone tab bar (solid with high contrast); stack headers stay solid                                       |
| expo-haptics            | A light tap on the record button, a success tap on "Done" in Recaps; none on web                                      |

**The save echo:** after a note is saved, the dot of the record button grows and comes back once (about 440 ms). It never loops. Moti and Skia are not used.

## Rules

1. Animate only what changed or needs attention.
2. No constantly moving backgrounds.
3. **Respect the system reduce motion setting and the app setting.** With either on, no animation runs and everything still works (state changes happen instantly, stack screens appear without sliding). The flag travels in the theme as `reduceMotion`.
4. Motion never carries meaning alone; the end state is always visible without it.
