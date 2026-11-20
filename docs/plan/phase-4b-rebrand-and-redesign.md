# Phase 4b: rebrand and redesign

## Goal

Ship the rec.to identity and the redesigned navigation, Home, capture, Echoes, Spaces, mood and auto lists, on phone and wide web.

Design reference: the maintainer's handoff package `design_handoff_recto` (brand, tokens, clickable prototype). It is a reference, not code: screens are rebuilt with the existing Expo and `packages/ui` patterns.

## Decisions taken before coding

The maintainer asked to run the phase without stopping; these follow the handoff's recommendations and can be revisited in review.

1. **Placement:** this phase runs after Phase 4 and before Phase 5. Phase 6 shrinks (no themes or textures); mood moves here from Phase 7.
2. **Home:** the fuller Home (Stream) replaces the "two actions only" principle ([ADR 0032](../adr/0032-product-name-recto-and-home.md)).
3. **Vocabulary:** code keeps `collection` and `today`; the UI says "Spaces" and "Echoes", like Inbox is shown as "Random stuff".
4. **Models:** new `pet` and `place` note kinds next to `person`, each with its own field suggestions.
5. **Echo modes:** "At a time" (events) and "Later" (resurfacing) work; "At a place" and "With someone" are shown disabled with a "Soon" label.
6. **Voice and photo:** wait for Phase 7 attachments. Capture has Text and Link.
7. **Local keys:** `echodump.session` and `echodump.db` keep their names.
8. **Package scope:** `@recto/*`, in one breaking commit.

## In scope

- Rename to rec.to (ADR 0032), single theme (ADR 0031), logo and icons.
- Tab navigation, Home (Stream), capture sheet (Text and Link), Echoes (At a time, Later), Spaces and profiles.
- Auto lists in notes. Mood of the day (moved from Phase 7).
- Wide web three-column layout.

## Out of scope

- Voice and photo capture (Phase 7 attachments).
- "At a place" and "With someone" echoes (shown as disabled "Soon" options).
- Onboarding screens, lock screen widgets (capture from anywhere stays post-MVP).
- Old themes, textures.

## Tasks

- [x] Rename package scope, app metadata, API names
- [x] Single theme tokens, fonts, typography, shape; atoms restyled; contrast test green
- [x] Logo atom, app icon, adaptive icon, splash, favicon
- [x] Tabs layout with center record button
- [x] Home (Stream)
- [x] Capture sheet with About, Spaces, Bring it back
- [x] List continuation in `core` and wired in capture and note screens
- [x] `mood_entries` table, sync and mood picker
- [x] Echoes screen with Done and Later
- [x] Spaces list, space detail, pet and place models, profile layout
- [x] Wide web layout
- [ ] Docs audit (glossary, user-flows, themes, motion, phase 6 and 7 files, READMEs, AGENTS.md) and review summary

## Acceptance criteria

- `pnpm lint`, `pnpm typecheck`, `pnpm test` pass; contrast test passes for light and dark.
- No visible "EchoDump" string (`rg -i echodump apps/mobile/src/i18n` returns nothing).
- Typing "- " at a line start shows "• "; Enter continues the list; Enter on an empty item ends it.
- One mood per local day; tapping the same face again clears it.
- `pnpm e2e:web` passes with updated selectors.

## Progress log

- 2026-11-20: the maintainer handed over the rec.to identity and asked to start this phase right away, while Phase 4 was still in review.
- 2026-11-20: renamed the product and the package scope. An untracked root `tsconfig.json` (extending `expo/tsconfig.base`) made ESLint fail on the API config files; it is not part of the repo and was set aside during the phase.
- 2026-11-20: one rec.to theme with Instrument Serif, Geist and Geist Mono. Every handoff color passed the contrast test unchanged; the dark wine `now` is too dim for text (3.65:1), so accent text uses `att`, now checked on `bg` and `surface`.
- 2026-11-20: `Logo` atom drawn with views (no `react-native-svg` needed for two rectangles and a dot); app icon and favicon from the handoff PNGs; the Android adaptive foreground and the splash symbol are generated from the logo grid so the symbol stays inside the adaptive icon's safe zone.
- 2026-11-20: tabs use Expo Router headless tabs (`expo-router/ui`), so the same triggers can later render as a sidebar on wide web. Routes stay `index`, `today`, `browse`, `search` (code names); the tabs read Home, Echoes, Spaces, Search.
- 2026-11-20: Home is composed by its route from three features (mood, echoes today, recent notes), since features do not import each other. Note rows lost their card and sit on hairlines with a mono meta line. The Maestro flow uses the new `home-dump` and `tab-spaces` IDs; the web e2e selectors are updated with the end of phase e2e run.
- 2026-11-20: capture is a form sheet. The handoff's "Tags" became "Spaces" chips (`#name`), because tags do not apply to notes (people rule 18) while the `#` shortcut already puts a note in collections; "About" lists people (profiles). "Later" creates an all-day event three days ahead with the new `later` source (scheduling rule 25). The "Recorded" toast is not built. Checked in the browser against the real stack: the event syncs with `source = later`.
- 2026-11-20: auto lists work from the text before and after each change (notes and collections rule 42), since `onChangeText` gives no caret; the same code runs on native and web. Shift+Enter for a plain newline is not built: phones have no Shift, and ending a list takes one more Enter. Checked by typing in the browser.
- 2026-11-20: `mood_entries` (one row per user and local day, unique index; cleared by soft delete so the row is reused) with the new [mood rules](../domain/mood.md). The faces are drawn with `react-native-svg` (added with `expo install`; Expo Go includes it). Checked against the real stack: picking then changing a face leaves one row with the new value.
- 2026-11-20: Echoes groups Today (overdue and today), Scheduled and "Later, picked for you" (scheduling rule 26). The "When you see someone" and "Near a place" groups are not shown, since those modes are not built. "Later" on a row is the existing 24 hour snooze; rows still ahead offer only Done, so a future occurrence is never snoozed to an earlier time.
- 2026-11-20: `pet` and `place` are profile models like `person` (people and tags rule 24), with default suggestions in migration 0007. The Spaces tab lists People, Pets and Places, then top-level collections with note counts, then "More" (Random stuff, all collections, Trash, views) and the account, so nothing from Browse is gone. Profile pages got the serif name and a soft wine birthday card; "in N days" on the card, the chip sections and the Pending checklist of the handoff are not built. System sub-collections have no stored name, so their names do not show under Shopping on Spaces.
- 2026-11-20: from 1024 px wide, the same headless tabs render as a 244 px sidebar (logo, New note, Home, Echoes, Spaces, Search) with a 300 px right rail of what comes back today. The handoff's sidebar list of spaces with counts, the inline composer on wide Home and the three column grid on a space are not built: the phone screens are reused in the middle column.

## Review summary

_Filled at the end of the phase._
