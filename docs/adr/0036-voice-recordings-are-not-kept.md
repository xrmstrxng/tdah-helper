# 0036. Voice recordings are transcribed and not kept

- Status: Accepted
- Date: 2026-11-24

## Context

[ADR 0033](0033-voice-capture-transcribed-on-the-server.md) left open whether the audio of a voice capture is kept with the note, to be decided with attachments.

## Options considered

- **Transcribe and drop the audio, on the server and on the device** (chosen).
- Keep the audio as an attachment of the note: storage for every spoken note, a player in the note, and a recording of the user's voice at rest on the server.

## Decision

A recording is sent to `POST /v1/transcriptions`, forwarded to the self-hosted Whisper service and forgotten; the device deletes its file once it has the text or gives up ([voice capture](../domain/voice-capture.md) rule 5). The note keeps only the text.

## Consequences

- Nothing of the user's voice is stored anywhere.
- A bad transcription cannot be replayed; the user records again or types.
- When on-device recognition replaces the upload (ADR 0033), nothing changes for the note.
