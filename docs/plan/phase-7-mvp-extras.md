# Phase 7: MVP extras

## Goal

Complete the MVP.

## In scope

- Image attachments: picker, client compression, presigned upload, 📎 count, offline download per collection setting, expo-image cache, "available when online" placeholder.
- Voice capture: a record button on capture, the audio transcribed on the self-hosted server ([ADR 0033](../adr/0033-voice-capture-transcribed-on-the-server.md)), the text read for dates like any typed note.
- Markdown export and import (Obsidian compatible, `attachments/` folder).
- Biometric lock for locked collections and people.
- Monthly mood calendar (the mood of the day itself was built in Phase 4b).
- Comfort collections and the optional hard day mode.
- "Remember this?" resurfacing with a daily limit.

## Out of scope

Everything in the post-MVP list of the [roadmap](../product/roadmap.md).

## Tasks

- [x] `attachments` table, presign endpoint and attachment error codes
- [x] Attachment picker, compression and upload queue
- [x] Attachment display, cache and offline download
- [x] Voice capture with server transcription (Whisper container, record button, upload)
- [x] Markdown export
- [x] Markdown import
- [x] Biometric lock
- [x] Monthly mood calendar (the `mood_entries` table and the daily picker exist since Phase 4b)
- [x] Comfort collections and hard day mode
- [x] Resurfacing with daily limit
- [x] Docs audit and review summary
- [x] Account deletion (asked in review on 2026-12-04: the App Store requires it)

## Acceptance criteria

- An attachment added offline uploads after reconnecting.
- An oversized file returns `ATTACHMENT_TOO_LARGE`, shown with a translated message.
- Export then import round trip preserves notes, collections, links and attachments.
- A locked collection requires biometrics.
- Mood data never leaves through any AI-related code path (no such path exists in the MVP).
- Resurfacing respects the daily limit.

After this phase's review, the maintainer decides whether to declare the MVP stable and release 1.0.0.

## Progress log

- 2026-11-24: Phase 6 approved; this phase started on `feat/phase-7-mvp-extras`, branched from the Phase 6 branch.
- 2026-11-24: attachments rules written ([attachments](../domain/attachments.md)): JPEG, PNG, WebP or HEIC, at most 10 MB after compression (chosen here; no rule existed). `POST /v1/attachments/presign` signs a 15 minute PUT to `users/<user>/attachments/<id>`, with type and length signed; the row syncs on its own and may only point at that key. The Trash purge deletes attachments (and their files) before notes, including those of purged notes. `S3_PUBLIC_ENDPOINT` is where devices reach the storage. Migration 0010; the AWS SDK moved to 3.1175 so the presigner and the client match.
- 2026-11-24: "Add image" sits in the note settings, under the date. The picked image is resized to 2048 px and saved as JPEG on the device (expo-image-manipulator), kept in the app folder (expo-file-system) and its row written `pending`, touching the note. The queue (`useAttachmentUploads`, mounted at the root) runs when an image is added, the connection returns or the app comes back; it presigns, PUTs and records the key. No local `pending_jobs` table: the pending rows are the queue. On the web the file lives in memory for the session only.
- 2026-11-24: `GET /v1/attachments/:id/download` signs a one hour GET. The note shows its images under the text (expo-image, disk cache keyed by the attachment id, so a new URL does not download again); offline and not on the device, a placeholder says "Available when online". Lists show a 📎 count from one shared live query. Collections get "Keep images offline" (`offline_attachments`): their notes' uploaded images download into the app folder.
- 2026-11-24: voice capture ([voice capture](../domain/voice-capture.md)): "🎙 Record" under the capture text records with expo-audio (at most 2 minutes), sends the file to `POST /v1/transcriptions` (multipart, at most 10 MB, `PAYLOAD_TOO_LARGE` above), which forwards it to the `whisper` compose service (`onerahmet/openai-whisper-asr-webservice:v1.10.0`, faster-whisper, model `small` by default via `WHISPER_MODEL`). The text is appended to the note and read for dates like typed text. The audio is never kept (the question ADR 0033 left open): the server forgets it and the device deletes it. Without `TRANSCRIPTION_URL` the API answers `TRANSCRIPTION_UNAVAILABLE`; offline the button says so before recording.
- 2026-11-24: Markdown export ([export and import](../domain/export-and-import.md)): no rule existed, so the format was chosen here: one file per note in its first collection's folder, YAML frontmatter, Obsidian links by path, images under `attachments/`, collections in `recto.json`. Built by `buildMarkdownExport` in `core`; the app zips it with fflate and shares it with expo-sharing, from Profile > Your data. Attachment file helpers moved to `shared/attachments` so features do not import each other. Events, moods and preferences are not exported yet.
- 2026-11-24: Markdown import: `parseMarkdownImport` in `core` reads a rec.to export or a plain Obsidian vault (simple YAML, flow and dash lists); the round trip is tested in `markdown-import.test.ts`. The app picks a zip (expo-document-picker), unzips it with fflate and adds everything in one transaction: collections reused by folder path, every note new (importing twice makes copies, chosen so nothing existing is ever changed), links between imported files, images kept on the device as pending attachments. The `data-export` feature became `your-data`.
- 2026-11-24: biometric lock ([lock](../domain/lock.md)) with expo-local-authentication (works in Expo Go): a toggle in the collection options confirms the owner, `LockedContentProvider` finds locked collections, their sub-collections (recursive query) and notes, `LockGate` covers the note, collection and person screens, and list rows show "🔒 Locked note". One unlock lasts until the app goes to the background. No passcode on the device means no lock; the web never unlocks. It is a privacy screen, not encryption.
- 2026-11-24: monthly mood calendar (mood rules 5 and 6), at Home > "See the month" (`/calendar`): the grid comes from `buildMonthGrid` in `core`, each day shows its face, a dot marks days with notes, and tapping a day lists the notes written that day (the maintainer asked for notes and moods together). The route composes the mood calendar and the notes list, so features stay apart.
- 2026-11-24: comfort collections and hard day mode (notes and collections rule 23): "Comfort collection" in the collection options; "Hard day mode" in Profile > Behavior (off by default; migration 0011 adds `hard_day_mode` and, for the next task, `resurfacing_daily_limit`); when on, Home shows "Hard day?", which opens the comfort notes as swipeable cards in an order that changes daily (`orderForDay` in `core`). Nothing reacts to the mood: the user opens it.
- 2026-11-24: "Remember this?" (reminders rules 10, 16 and 17): `pickResurfacedNotes` in `core` walks the pool in a fixed order day by day, so Home and the notifications agree without a log of what was shown; `planResurfacing` schedules up to the daily limit (preference, 0 to 3, default 1) at the new `resurfacing` notification type's time of day, three hours apart, merged with the occurrence plan under the iOS limit. Those notifications carry no Done or Snooze. "Bring notes back" sits in the collection options; the daily limit and the time in Profile > Notifications.
- 2026-11-24: docs audit: both READMEs, roadmap, architecture overview, security, user flows, offline behavior, the guides, [ADR 0035](../adr/0035-markdown-export-as-an-obsidian-vault.md) (export layout) and [ADR 0036](../adr/0036-voice-recordings-are-not-kept.md) (audio not kept).
- 2026-11-24: fix found in review: after saving a note the capture draft kept the note's text in memory, so a later autosave (the app going to the background, the screen closing) wrote it back and the next capture opened with it. `take()` now empties the draft when the note is saved, and saving an empty draft removes the row.
- 2026-11-24: asked in review: "Take photo" next to "Add image" opens the camera (permission asked first; a refusal is explained, not an error).
- 2026-11-24: asked in review: the images and their buttons moved out of the note settings to right under the text; each image carries a quiet Remove and a word only while it waits or failed.
- 2026-11-24: review round on the phone: (1) "Later" left the item in today's list, still marked overdue: a snoozed occurrence is now listed on the day and time it comes back (`showsOn` in the agenda); (2) the filled "Done" button read as already done: Done and Later now carry the same weight; (3) Geist Mono dropped from date lines, labels and meta: the maintainer found it heavy; (4) "Take photo" and "Add image" on the capture sheet too, attached once the note is saved.
- 2026-11-24: asked in review: "Later" became **Postpone** (scheduling rule 20 changed): a picker with the capture's date chips opens in place, in Recaps and on the note page; a pick before now is refused with a message; a day alone keeps the item's own time (`calculatePostponedUntil` in `core`). The notification button keeps "Snooze 1 day".
- 2026-11-25: asked in review ([ADR 0037](../adr/0037-home-without-greeting-and-a-navy-accent.md)): Home lost its date line and greeting (too much on one screen); the mood faces are centered; "Remember this?" became the one card above the dump bar, shown only when something comes back; the accent turned navy (`#1B2F6E` light, `#2E4FA3` dark), since the wine read as a warning. Wine stays for what is late and, asked right after, for the record button (`record` token). The app icon still carries the wine dot.
- 2026-11-25: asked in review (scheduling rule 29): on Home, a note that is overdue or due today carries a flag at the right of its row ("!" in wine, or a navy dot for today); it opens a sheet over the blurred screen with Done, Postpone and Change date (`rescheduleEvent`: the event itself moves, never before now). Overdue rows in Recaps, the Home summary and the note page are wine (`late` text tone added to `packages/ui`). "Já fiz" is "Feito" again. A typed date now has a Save button: the maintainer could not finish postponing because the chip was the only way to confirm. Done is outlined in the sheet and on the note page too: filled, it read as already done.
- 2026-11-25: asked in review ([ADR 0038](../adr/0038-home-is-the-agenda-recaps-the-stream.md)): Home and Recaps swapped. Home is the agenda under a logo header (the maintainer wants the urgent view first); Recaps keeps the search and gets the stream (mood, "Remember this?", dump bar, recent notes with due flags). The `home` feature became `stream`. "See the month" and "Hard day?" are small grey links (`Button size="small"`). The e2e tests open capture through the record button.
- 2026-11-25: asked in review ([ADR 0039](../adr/0039-home-header-with-search-and-todays-recaps.md)), after seeing the swap: the stream stays on Home, but its bottom lists only today's recaps (`DueToday`); the Recaps tab lists every recap and then the recent notes. Home gained a header: logo at the left (its dot wine again, `record`), the motto "Record now, recap later" with "rec" in wine, a magnifier that opens the search bar in place, and a hairline under it. "N recaps today" is gone. Home's group is labelled "Next recaps" instead of "Today". The header shows the symbol alone, without the wordmark.
- 2026-11-25: asked in review: the header moved to the tabs layout, above every tab, with the search pane opening over whatever tab is showing (`SearchPane`, the tabs stay mounted behind it); each tab starts with its title. `TabScreen` no longer clears the status bar: the layout does.
- 2026-11-25: asked in review: the strong agenda card is a neutral surface (on the wine tint the wine text read as a darker red); more room under the group labels and in the capture sheet header, which sat against the edges.
- 2026-11-25: asked in review (notes and collections rule 43): the Recaps tab got its search box back, now with filter chips: person, place, tag, days and status, picked in a sheet. `matchesFilters` in `core` (tested); `FILTERABLE_NOTES_SQL` brings each note's collections, their tags and its first event. A filter alone lists notes; words rank them.
- 2026-11-25: fix found on the phone: the sheet did not move for the keyboard, so a typed postpone date was hidden; the card now rises with it and scrolls when taller than the room left.
- 2026-11-25: asked in review ([ADR 0040](../adr/0040-recaps-is-the-inbox-of-every-note.md)): Recaps repeated Home's overdue items, so it became the inbox of every note: search, filters, an order (Recent, Upcoming, Priority; `compareNotes` in `core`, tested) and the due flags as the only alerts. The agenda groups and the countdown left it; the countdown sits on Home above "Next recaps". Priority can be picked while writing (priority rule 13), so a note is Important without a date. `TodayScreen`, `EchoGroup` and the Recent list were removed.
- 2026-11-25: asked in review: the inbox controls folded into one row: "People" and "Places" (a scope by profile model, `profileModel` in the core filters), "Advanced filters" and "Order", the last two unfolding their chips when tapped. Found on the way: prettier renumbers a markdown list, so rules 43 and 44 of notes and collections now sit in a section of their own.
- 2026-11-25: asked in review, third pass on the filters: two buttons, Filters and Order. Filters opens a sheet with People, Places (each with "All" or one by one), the user's collections, Tags, Days and Status; any number of picks, "or" within where and tags, "and" across; the picks on sit under the buttons as removable chips. A section counts for its profile (parents joined in `FILTERABLE_NOTES_SQL`).
- 2026-11-25: asked in review: People and Places in the sheet show only their three busiest pages (`pickFeatured`, tested) and "+N", which swaps the sheet for the whole list with a search by name; an empty kind says so instead of offering "All". "Done" moved to the top right of the sheet, next to the title: under Status it read as one more status.
- 2026-11-25: fix found on the phone: Postpone on a one-off event changed nothing, because the write kept only `events.done_at` for non-repeating events and dropped `snoozed_until`. Every occurrence state now goes to the day's `event_occurrences` row; a one-off event also keeps done on itself (scheduling rule 12 reworded).
- 2026-11-25: fix found on the phone: the keyboard covered the typed postpone date on Home; the Home, Recaps and search lists now make room for the keyboard (iOS inset adjustment).
- 2026-11-25: asked in review: Pets left the Spaces list (people and tags rule 24); the model stays for data already there.
- 2026-11-25: fix found on the phone: nothing synced after a Postpone. The API turned only `*_at` columns into dates, so `snoozed_until` reached Drizzle as a string and every upload with a snooze failed with 500, which stops the device queue (PowerSync retries the same batch). `_until` is a timestamp suffix now; unit test added.
- 2026-11-25: asked in review: a 1 to 5 star rating on the note page (notes and collections rule 45; `rating` column, migration 0012, filter "N★ or more" and order in the inbox; pulled from the post-MVP list), and "@" autocomplete of people in the capture text and in the Recaps search (rule 46; `findMentionQuery`, `suggestPeople`, `completeMention` in `core`, tested).
- 2026-11-25: asked in review: the phone tab bar is opaque; the blur and the translucent background went (ADR 0034 amended).
- 2026-11-26: asked in review, to fill the empty Home: a heart on notes (rule 47; `favorite` column, migration 0013) and four blocks under today's recaps (rule 48): Important without a date, one favorite a day ("Fav recap", navy tint), people's dates within 30 days as tiles (`source_field` now travels with the agenda item), and one profile field a day ("Did you know"). Each hides when empty.
- 2026-11-26: asked in review, motion (all with reduce motion off): Done strikes the row through and slides it out before the list closes up; the picked mood face springs up with a ripple halo; action sheets spring up from below and slide back down; chips fill from the inside and the active filter chips slide in and fade out; a tab switch fades its content in with an 8 px slide toward the tab that was open (in place, nothing remounts) and the logo dot blinks once; the magnifier turns into the X as the search pane comes down from the header; a note just saved glows navy for a second where it shows up next (`emitSaveEcho` now carries the note id).
- 2026-11-26: fix found on the phone: voice capture failed with a network error before reaching the API. React Native's fetch rejected the multipart body built from the recording's file URI; the file now goes through expo-file-system's native upload (the same path attachments use), with the one token refresh `requestAuthorized` would do. The server path had been verified with a probe (200 in 3.7 s).
- 2026-11-26: asked in review: the capture sheet is a composer with one row of icons (`IconButton` in `packages/ui`, Ionicons): microphone, camera, clip, clock (recap), person (About and Spaces), flag (priority); every option hidden until tapped, navy when set. The "coming soon" recap tiles are gone (scheduling rule 25). No emoji anywhere: attachment counts and locked notes use icons, "Hard day?" lost its emoji. Stars and the heart on the note page are icons without words.
- 2026-11-26: asked in review: the tab switch transition is gone; the capture toolbar is docked at the bottom of the sheet above the keyboard, with its panel opening over the icons, instead of floating under the text; the last heart glyphs became icons; the daily fact card leads with the person and the field, the value under them.
- 2026-11-26: asked in review: the picture icon replaces the clip; the capture toolbar follows the keyboard height the system announces, since KeyboardAvoidingView left it behind the keys inside the modal; the composer asks for focus again once the sheet is up, so the keyboard opens by itself.
- 2026-11-26: asked in review: a person picked from the "@" suggestions is written without the "@" and shown in navy, underlined, in the capture text (the input renders styled spans for the linked names); the save no longer offers that person again.
- 2026-11-30: fix found on the phone: a postponed note kept its original date in the Recaps inbox while the countdown already used the new one; the inbox query now takes the open snooze into account (scheduling rule 20).
- 2026-11-30: asked in review (notes and collections rule 49): a Recaps row slides left to show Move to and Delete (`react-native-gesture-handler`'s ReanimatedSwipeable, added to the app). Delete is the 30 day Trash; Move to opens a sheet of spaces and pages and replaces every membership (`moveNoteToCollection`).
- 2026-11-30: asked in review: the Inbox is "Aleatoriedades" in Portuguese (English keeps "Random stuff"), and Move to offers it only as a quiet last link, only for a note that is in a space (`moveNoteToInbox` leaves every space and page): a loose note starts there, as the maintainer pointed out.
- 2026-11-30: fix found on the phone: the swiped row let its text show over the actions while opening and closing (transparent row) and dragged with double friction; the row now has the screen background, no friction, narrower actions and a shorter "Move" label.
- 2026-11-30: asked in review: the rating filter is a pick of star counts ("1 ★" to "5 ★", any number of them) instead of "N or more".
- 2026-11-30: asked in review: dragging a row past 60% of its width fills the pane with Delete and runs it on release, like WhatsApp, with a light haptic at the threshold.
- 2026-11-30: asked in review: holding a Recaps row of a note with an open date opens the Done, Postpone and Change date sheet (scheduling rule 30); the due context now knows every open occurrence of the agenda window, not only today's and the overdue ones. The row's heading signs moved to their own component to keep the row's complexity under the limit.
- 2026-11-30: found in review: "2 de dezembro" was not read as a date (only the weekday before it was, and the words stayed in the text). The parser now reads a day with its month's name, in both languages, with an optional weekday before and year after (scheduling rule 3).
- 2026-11-30: fix found on the phone: holding a postponed note did nothing, because the due map kept only pending occurrences; postponed ones count too, for the day they come back (rule 30).
- 2026-11-30: asked in review: after Today or Tomorrow (or any day picked without a time) a "Time" chip offers a typed time ("15h", "9:30"); optional, the day alone stays all-day (scheduling rule 31). Core got `parseTypedTime` and `atTimeOfDay`.
- 2026-11-30: fix found on the phone: an all-day note for today showed as late from midnight (Home flag, "Atrasado", the Overdue filter). An all-day item is late from the next local day only (scheduling rule 32); the escalation rule and the search filters take `allDay`. The typed time now applies as soon as it is understood: a note saved right after typing "19h" kept the day without the time.
- 2026-11-30: asked in review: the Order button reads "Order: Upcoming" once an order is picked and folds the orders after the pick; Days and Status in the Filters sheet take any number of picks (any of them), like the other groups (notes and collections rules 43 and 44).
- 2026-12-01: asked in review: a done dated note shows a green check next to its heading on Recaps (scheduling rule 33). The theme's `done` token, a grey nobody used, turned green in both palettes (themes doc updated).
- 2026-12-01: found on the web in review: two React errors showed as toasts over the capture toolbar, which hid the icons (the toasts are dev only). The composer put styled text inside the field, which the web does not take (a plain controlled field there); the logo passed an Android-only accessibility prop that the web forwarded to the DOM (now `aria-hidden` on the web, the native props elsewhere).
- 2026-12-01: asked in review: the capture field on the web no longer shows the browser's focus ring (it framed the field in white).
- 2026-12-01: asked in review: on wide web, every screen (capture, a note, a space, the calendar) now sits in the middle column between the sidebar and the rail, like X; before, only the four tabs had the frame and the rest filled the window. The frame moved from the tabs layout to the root layout (`WebShell`, `WebSidebar`).
- 2026-12-04: asked in review, for the App Store (guideline 5.1.1): "Delete account" under the account on Profile. A sheet explains what goes, suggests exporting first and asks the password again; `POST /v1/auth/delete-account` removes the files, the user row and everything under it by cascade (security doc, "Account deletion"; offline behavior rule 5). Taken out of the post-MVP list in the scope doc.
- 2026-12-04: local setup: PowerSync's host port comes from `POWERSYNC_PORT` in `infra/.env` (default 8080), because 8080 is taken on the maintainer's machine; before, a scratch compose override did it and got lost between sessions.
- 2026-12-11: closing, at the maintainer's request: every check ran on the branch (see the review summary). Found and fixed: the Inbox space (Spaces > More) showed no notes since ADR 0040 took the `InboxScreen` name for Recaps and left the route rendering it without its parts; the Inbox space has its own `InboxCollectionScreen` again (the browser e2e caught it). Three type errors in `@recto/ui` under `exactOptionalPropertyTypes` (the theme options and the collapsible section's animation props). The mobile tests could not import `@recto/ui` because Reanimated 4's worklets module is native only under Jest: the Jest config now uses the package's own resolver. The archive test's fake database lacked `getOptional`, read for the preference since Phase 5. Two feature imports broke the dependency rule: the "Remember this?" planner and pool query moved to `src/shared/resurfacing` (scheduling and notes both need them) and the Home card and its hook to `notes`; the `resurfacing` feature folder is gone. The organization and scheduling e2e scripts looked notes up by their typed text, which scheduling rule 28 trims on save ("Almoço com Bia na sexta" is stored as "Almoço com Bia").
- 2026-12-11: the first CI run (the repository had never run it before today, `main` was only local) failed on the mobile lint: `process.env` was `any` on the runner, because the types come from `expo-env.d.ts`, which Expo generates and git ignores. `apps/mobile/tsconfig.json` now lists `expo/types` itself. Reproduced locally by hiding the generated file.

## Review summary

### What was built

- **Images on notes:** "Add image" in the note settings; compressed on the device (2048 px, JPEG), kept locally, uploaded through a presigned URL when online, shown under the note's text, 📎 count in lists, "Keep images offline" per collection, files deleted with the Trash purge ([attachments](../domain/attachments.md)).
- **Voice capture:** "🎙 Record" on the capture sheet; the recording is transcribed by the self-hosted Whisper service (new `whisper` compose service) and appended to the note, then read for dates like typed text. The audio is never kept ([voice capture](../domain/voice-capture.md), ADR 0036).
- **Your data** (Profile): Markdown export as a zip laid out as an Obsidian vault, and import of such a zip or any zipped vault ([export and import](../domain/export-and-import.md), ADR 0035).
- **Biometric lock:** per collection, person, pet or place; Face ID, fingerprint or passcode; one unlock until the app goes to the background; "🔒 Locked note" in lists ([lock](../domain/lock.md)).
- **Calendar** (Home > "See the month"): the month's mood faces, a dot on days with notes, the picked day's notes (mood rules 5 and 6).
- **Hard day mode** (off by default) and comfort collections: "Hard day?" on Home opens the comfort notes as cards (notes and collections rule 23).
- **Account deletion** (Profile > account > "Delete account", 2026-12-04): the password typed again, then every row, file and session goes on the server and the device clears itself ([security](../architecture/security.md), "Account deletion").
- **"Remember this?":** collections marked "Bring notes back" resurface up to a daily limit (0 to 3, default 1) as a notification at a chosen time and as a Home section, rotating through the pool (reminders rules 10, 16 and 17).
- **Server:** `attachments` table (migration 0010), `hard_day_mode` and `resurfacing_daily_limit` preferences (0011), `POST /v1/attachments/presign`, `GET /v1/attachments/:id/download`, `POST /v1/transcriptions`, `POST /v1/auth/delete-account`, new error codes `ATTACHMENT_NOT_FOUND`, `ATTACHMENT_TOO_LARGE`, `UNSUPPORTED_MEDIA_TYPE`, `PAYLOAD_TOO_LARGE`, `TRANSCRIPTION_UNAVAILABLE`; `S3_PUBLIC_ENDPOINT` and `TRANSCRIPTION_URL`.

### How to try it

Rebuild the API image, start the stack (the `whisper` service downloads its model on first start), set `S3_PUBLIC_ENDPOINT` and `POWERSYNC_PUBLIC_URL` in `infra/.env` to the computer's LAN address, then on the phone: add an image to a note offline and watch it upload when back online; tap Record and say "consulta amanhã 9h"; export from Profile > Your data and open the zip in Obsidian, then import it back; lock a collection and reopen it; open the calendar from Home; turn on hard day mode and mark a collection as comfort; mark a collection "Bring notes back" and look at Home the next day.

### Checks

Run on 2026-12-11, before the pull request, at the maintainer's request (the 2026-11-23 decision had kept them for the end):

| Check            | Result                                                                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm lint`      | Passes: 0 errors, no dependency violations, no dashes. 9 `max-lines-per-function` warnings on screens that are one responsibility each (left as they are). |
| `pnpm typecheck` | Passes in the 7 packages.                                                                                                                                  |
| `pnpm test`      | Passes: core 35 files, contracts 4, ui 1, API 18 files (112 tests, Postgres in Testcontainers), mobile 35 suites (132 tests), scripts.                     |
| `pnpm e2e:web`   | The four scripts pass against the compose stack and the web dev server (Edge, headless). The first run caught the Inbox space bug (progress log).          |

Nothing was tried on a device yet: voice capture, the biometric lock and the offline upload of an image wait for the first iPhone build.

### Acceptance criteria

| Criterion                                                                         | Result                                                                                           |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| An attachment added offline uploads after reconnecting                            | Built (the queue runs when the connection returns), not checked on a device                      |
| An oversized file returns `ATTACHMENT_TOO_LARGE`, shown with a translated message | Passes (`attachments.integration.test.ts`); the device also refuses before keeping the file      |
| Export then import round trip preserves notes, collections, links and attachments | Passes (`markdown-import.test.ts` round trips notes, collections, links and image embeds)        |
| A locked collection requires biometrics                                           | Built, not checked on a device                                                                   |
| Mood data never leaves through any AI related code path                           | Holds: voice capture only carries the recording made on the capture sheet (voice capture rule 6) |
| Resurfacing respects the daily limit                                              | Passes (`resurfacing.test.ts`)                                                                   |

### Deviations

- **Audio is not kept** with the note (ADR 0036); ADR 0033 had left it open.
- **The lock is a privacy screen**, not encryption (lock rule 7).
- **The export leaves out** dates and repetitions, moods and preferences; **importing twice makes copies**.
- **On the web:** images picked stay in memory for the session, there are no biometrics (locked collections stay locked) and no voice recording file system.
- **Whisper runs on the CPU** and is slower than on-device recognition; the model (`small`) was chosen for Portuguese without measuring.
- **Comfort cards do not react to the mood** of the day; the user opens them.
- Limits chosen without a written rule: images at most 10 MB after compression, recordings at most 2 minutes and 10 MB.

### Open questions for the maintainer

1. Resolved on 2026-12-11: the checks ran before the pull request (see Checks).
2. Keep "Remember this?" as built (invisible until a collection is marked), or drop it from the MVP?
3. After this review: declare the MVP stable and release 1.0.0 ([ADR 0022](../adr/0022-release-please-semver-from-commits.md))? Phase 4 is still formally in review.
4. The maintainer asked to look at people and places next; that work is not part of this phase.
