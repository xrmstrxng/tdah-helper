# Themes

Each theme is a palette, typography, a texture and a motion personality, in light and dark. Decision: [ADR 0015](../adr/0015-themes-typography-motion.md).

Source of truth for values: [`packages/ui/src/theme/palettes.ts`](../../packages/ui/src/theme/palettes.ts). The tables below mirror it; when a value changes, change both in the same commit.

## Token roles

| Role              | Use                                                                                                                                                                                       |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bg`              | Screen background                                                                                                                                                                         |
| `surface`         | Cards, sheets, inputs                                                                                                                                                                     |
| `text`            | Main text                                                                                                                                                                                 |
| `muted`           | Secondary text                                                                                                                                                                            |
| `border`          | Hairlines and outlines (decorative, not text)                                                                                                                                             |
| `now` / `onNow`   | The single "now" highlight and the text on it                                                                                                                                             |
| `attBg` / `att`   | "Attention" background and its text                                                                                                                                                       |
| `lateBg` / `late` | Overdue and error background and its text (always with an icon or text). `late` is only ever used as text on `lateBg`: on `bg` it is unreadable in the dark Editorial and Red Wine themes |
| `done`            | Completed state text and icons                                                                                                                                                            |
| `collection.*`    | Collection color blocks (added in Phase 6)                                                                                                                                                |

## Contrast test

[`contrast.test.ts`](../../packages/ui/src/theme/contrast.test.ts) checks these pairs for every theme and appearance and fails CI below **4.5:1**: `text` on `bg` and `surface`, `muted` on `bg` and `surface`, `onNow` on `now`, `att` on `attBg`, `late` on `lateBg`, `done` on `bg` and `surface`. When a value fails, adjust it minimally.

Adjustments made so far:

- Red Wine light `att`: the starting value `#556B2F` reached 4.36:1 on `attBg`; now `#51672C` (4.63:1).
- `done` had no starting value; values were chosen per theme to pass AA.

High contrast and the readable font are accessibility toggles that work on top of any theme (Phase 6). Only Minimal is wired in the app today; the others are values only until Phase 6.

## Minimal Tech (default)

- Feel: clean, precise, technological.
- Fonts: **Geist** (UI and body), **Geist Mono** (dates, counters, times).
- Texture: very subtle dot grid. Motion: fast, blur to sharp reveals. Save echo: pixel pulse.

| Role          | Light                 | Dark                  |
| ------------- | --------------------- | --------------------- |
| bg            | `#F5F5F2`             | `#0E0E10`             |
| surface       | `#FFFFFF`             | `#17171A`             |
| text          | `#0E0E10`             | `#F5F5F2`             |
| muted         | `#6E6E73`             | `#A1A1A6`             |
| border        | `#E2E2DE`             | `#2A2A2E`             |
| now / onNow   | `#2F5BFF` / `#FFFFFF` | `#5B7CFF` / `#0E0E10` |
| attBg / att   | `#FFF1C2` / `#6B4E00` | `#3A2F0B` / `#FFD166` |
| lateBg / late | `#FDE7E8` / `#C4262E` | `#3A1214` / `#FF6B70` |
| done          | `#1E7A4C`             | `#5CD69B`             |

## Ocean (calm)

- Feel: Mediterranean, white plaster, sea blues, sand, olive. Calm and relaxing.
- Fonts: **Instrument Serif** (titles), **Manrope** (body and UI).
- Accents: sky `#A9C4E4`, sand `#D9BF94`, olive `#8A9A5B`.
- Texture: soft blurred watercolor mesh gradient (blues and sand) with light grain. Motion: slow, wave-like easing. Save echo: ripple wave.

| Role          | Light                 | Dark                  |
| ------------- | --------------------- | --------------------- |
| bg            | `#F6F4EF`             | `#0F1B2D`             |
| surface       | `#FFFFFF`             | `#16263D`             |
| text          | `#1B3358`             | `#EAF1F8`             |
| muted         | `#5E6B7E`             | `#9DB0C6`             |
| border        | `#E3DED3`             | `#24384F`             |
| now / onNow   | `#1F4E8C` / `#FFFFFF` | `#A9C4E4` / `#0F1B2D` |
| attBg / att   | `#F1E4CB` / `#6B4F1D` | `#3A2F1C` / `#E6CC9C` |
| lateBg / late | `#F6DCD6` / `#A33A2C` | `#3B1C1A` / `#F2A08F` |
| done          | `#3F6B3A`             | `#A9C98A`             |

## Editorial Creative (bold)

- Feel: vintage poster: huge heavy serif typography, cobalt, tomato red, butter yellow on cream.
- Fonts: **Fraunces** Black with the soft axis (titles: "Create note", "Browse", collection and person names), **Bricolage Grotesque** (body and UI).
- Collection blocks: petrol `#1A5D74`, olive `#6B7A3A`, canyon rose `#B06C68`, pale pink `#F4BEBB`, quiet tide `#BCE8FF` (text color chosen for contrast).
- Tomato red is the brand's positive highlight ("now"), **not** the error color. Overdue uses burgundy with an icon and text.
- Texture: risograph print grain. Motion: playful, slight bounce. Save echo: stamp.

| Role          | Light                 | Dark ("the poster itself") |
| ------------- | --------------------- | -------------------------- |
| bg            | `#F7F1E3`             | `#111C52`                  |
| surface       | `#FFFDF7`             | `#1A2766`                  |
| text          | `#1B2F86`             | `#FCE8A6`                  |
| muted         | `#5A6496`             | `#D8D2B4`                  |
| border        | `#E6DCC4`             | `#2A3A80`                  |
| now / onNow   | `#D72B30` / `#FFFFFF` | `#D72B30` / `#FFFFFF`      |
| attBg / att   | `#FCE8A6` / `#1B2F86` | `#FCE8A6` / `#111C52`      |
| lateBg / late | `#F3D3DA` / `#5B052C` | `#F4BEBB` / `#5B052C`      |
| done          | `#3F5A26`             | `#BCE8FF`                  |

## Red Wine (sophisticated)

- Feel: burgundy, wine, velvet, olive green, Persian rug warmth, cream.
- Fonts: **Bodoni Moda** (titles), **Hanken Grotesk** (body and UI).
- Accents: olive `#556B2F`, rose `#B06C68`, walnut `#6B3E26`.
- Texture: fine velvet grain. Motion: smooth, elegant fades, subtle parallax. Save echo: soft fade.

| Role          | Light                 | Dark                  |
| ------------- | --------------------- | --------------------- |
| bg            | `#F0E6D0`             | `#2A0614`             |
| surface       | `#F8F1E2`             | `#3A0C1E`             |
| text          | `#2A0614`             | `#F0E6D0`             |
| muted         | `#7A5A62`             | `#C9AFA5`             |
| border        | `#DCCBB0`             | `#4E1A2C`             |
| now / onNow   | `#8E1B2E` / `#F8F1E2` | `#B06C68` / `#2A0614` |
| attBg / att   | `#E7DCC0` / `#51672C` | `#3B4A22` / `#E8DDB5` |
| lateBg / late | `#F3D5D5` / `#5B052C` | `#F0E6D0` / `#5B052C` |
| done          | `#4A5E28`             | `#C2CF8F`             |

## Shape

Corners are soft in every theme ([`shape.ts`](../../packages/ui/src/theme/shape.ts)): `radius.control` (14) for inputs, regular buttons and inline messages, `radius.card` (22) for large buttons and cards. The maintainer asked for rounder shapes after the first device test (2026-10-14).

## Fonts

Loaded with `expo-font` from `@expo-google-fonts/*` packages, one weight per subpath import so unused weights are not bundled ([`fonts.ts`](../../packages/ui/src/theme/fonts.ts)). Geist and Geist Mono are verified available. The other families are verified when Phase 6 adds them; any family missing from `@expo-google-fonts` is bundled from its OFL files.
