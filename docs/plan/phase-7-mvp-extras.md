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
- [ ] Docs audit and review summary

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

## Review summary

_Filled at the end of the phase._
