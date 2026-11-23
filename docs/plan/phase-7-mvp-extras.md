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

- [ ] `attachments` table, presign endpoint and attachment error codes
- [ ] Attachment picker, compression and upload queue
- [ ] Attachment display, cache and offline download
- [ ] Voice capture with server transcription (Whisper container, record button, upload)
- [ ] Markdown export
- [ ] Markdown import
- [ ] Biometric lock
- [ ] Monthly mood calendar (the `mood_entries` table and the daily picker exist since Phase 4b)
- [ ] Comfort collections and hard day mode
- [ ] Resurfacing with daily limit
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

_No entries yet._

## Review summary

_Filled at the end of the phase._
