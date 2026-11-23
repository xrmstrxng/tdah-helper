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
- [x] Docs audit (glossary, user-flows, themes, motion, phase 6 and 7 files, READMEs, AGENTS.md) and review summary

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

- 2026-11-20: docs audit, and `pnpm e2e:web` (24 steps, Phases 2 to 4b) passing in sequence.
- 2026-11-23: the maintainer approved Phase 4b and asked to start Phase 5. The open questions above stay open.

## Review summary

### What was built

- **Identity:** the product is rec.to everywhere a person sees it (app name, API title, auth app name, docs), the packages are `@recto/*`, and the app has the new logo, icon, adaptive icon, splash and favicon. One theme in light and dark with Instrument Serif, Geist and Geist Mono.
- **Navigation:** text-only tabs (Home, Echoes, Spaces, Search) around a wine record button; on wide web a sidebar and a right rail of what comes back today.
- **Home:** date, mood of the day, greeting, dump bar, "N coming back today", recent notes.
- **Capture:** a form sheet with Text and Link, list buttons, About (people, pets, places), Spaces chips and Bring it back (At a time, Later; At a place and With someone shown as Soon).
- **Auto lists** while typing, in capture and on the note page, and list items shown with their marker in note rows.
- **Echoes:** Today, Scheduled and "Later, picked for you", with Done and Later.
- **Spaces:** People, Pets, Places and the top-level collections, then More (Random stuff, all collections, Trash, views). Pets and places are new profile models with their own suggestions.
- **Mood of the day:** a new synced table, one row per day, picked, changed or cleared with one tap.
- **New rules:** scheduling 25 and 26, notes and collections 42, people and tags 24, and the new [mood](../domain/mood.md) rules. ADRs 0031 and 0032; ADR 0015 is superseded.
- **Tests:** API 95, app 113, core 116, contracts 19, ui 28, plus `pnpm e2e:web` with 24 steps (Phases 2, 3, 4 and the new 4b file) passing in sequence.

### Acceptance criteria

| Criterion                                                                                | Result                                                          | Where                                                                  |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `pnpm lint`, `pnpm typecheck`, `pnpm test` pass; contrast test passes for light and dark | Pass                                                            | `contrast.test.ts`                                                     |
| No visible "EchoDump" string                                                             | Pass: `git grep -i echodump apps/mobile/src/i18n` finds nothing |                                                                        |
| "- " shows "• "; Enter continues the list; Enter on an empty item ends it                | Pass                                                            | `core` `lists.test.ts`; e2e redesign step 1                            |
| One mood per local day; tapping the same face again clears it                            | Pass                                                            | `mood.test.ts`, `mood-upload.integration.test.ts`; e2e redesign step 3 |
| `pnpm e2e:web` passes with updated selectors                                             | Pass                                                            | 24 steps                                                               |

### How to try it

```sh
docker compose -f infra/docker-compose.yml up -d --build
pnpm --filter @recto/mobile web     # http://localhost:8081, phone width in DevTools, or wider than 1024 px for the sidebar
pnpm e2e:web
```

### Deviations from the handoff

- **"Tags" on capture became "Spaces" chips**, because tags do not apply to notes (people and tags rule 18) and `#` already puts a note in collections.
- **"Later"** is an all-day event three local days ahead (scheduling rule 25). The handoff only said "the app picks a good moment".
- **Mood values** are the five face names, not 1 to 5 with a note as the old data model planned.
- **Not built:** the "Recorded" toast after saving; onboarding; lock screen widgets (capture from anywhere stays post-MVP); "in N days" on the birthday card; chip sections and the Pending checklist on profiles; the wide web inline composer, sidebar list of spaces and three column space grid; Shift+Enter for a plain newline.
- **Kept on purpose:** `echodump.session`, `echodump.db`, the Postgres user and the S3 bucket (ADR 0032).
- **New dependency:** `react-native-svg` for the mood faces (included in Expo Go).

### Found during the phase

- An untracked root `tsconfig.json` (extending `expo/tsconfig.base`, created on 2026-10-16) makes ESLint fail on `apps/api/drizzle.config.ts` and `vitest.config.ts`. It was set aside during the phase and put back at the end; deleting it fixes lint.
- Docker Compose v5 with buildx 0.37 refuses to build the API through bake without an explicit `--allow` for the Dockerfile; `docker build -f apps/api/Dockerfile -t echodump-api .` works.
- Port 8080 was taken on this machine, so PowerSync ran on 8090 through a local compose override for the e2e run.

### Not verified on this machine

- iOS and Android: the form sheet, the record button and the mood faces were only checked in the browser.

### Open questions for the maintainer

1. Is "Later = three days ahead, all day" the right default, or should the app pick differently (for example the next weekend morning)?
2. Should "Tags" on capture become real note tags (a change to people and tags rule 18), or stay as Spaces chips?
3. Final bundle identifiers: they are `com.recto.app` placeholders until a domain exists (ADR 0023).
4. Phase 4 is still waiting for approval; this phase started at your request before it.
