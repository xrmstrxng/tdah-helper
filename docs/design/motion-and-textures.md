# Motion and textures

Status: textures are retired by [ADR 0031](../adr/0031-single-recto-theme.md): rec.to has no textures and one save echo (the accent dot pulses once). Motion, haptics and reduce motion below still apply and are built in Phase 6. The texture notes are kept for history.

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

| Tool                    | Use                                                                  |
| ----------------------- | -------------------------------------------------------------------- |
| React Native Reanimated | Layout and entering animations, scroll-driven reveals, the countdown |
| Moti                    | Simple declarative enter and exit                                    |
| Skia                    | Textures and the save "echo" effect                                  |
| expo-blur               | Frosted headers and menus                                            |
| expo-haptics            | Light confirmation                                                   |

Each theme has its own **echo animation on save**: Ocean is a ripple wave, Editorial a stamp, Red Wine a soft fade, Minimal a pixel pulse.

## Rules

1. Animate only what changed or needs attention.
2. No constantly moving backgrounds.
3. **Respect the system reduce motion setting and the app setting.** With either on, no animation runs and everything still works (state changes happen instantly).
4. Motion never carries meaning alone; the end state is always visible without it.
