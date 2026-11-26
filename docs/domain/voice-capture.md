# Voice capture

Added in Phase 7 ([ADR 0033](../adr/0033-voice-capture-transcribed-on-the-server.md)).

1. The capture sheet has a record button. One tap starts recording, another tap stops it.
2. The recording is sent to the user's own server, transcribed by its Whisper service in the app's language (Portuguese or English), and the text is added to the note being typed. From there it is read like typed text, so "consulta amanhã 9h" becomes the note "Consulta" with its date ([scheduling](scheduling.md) rules 18 and 28).
3. A recording stops on its own after **2 minutes**. The server refuses a file over 10 MB with `PAYLOAD_TOO_LARGE`.
4. Voice capture needs a connection. On the phone the recording goes up through the native uploader (expo-file-system, multipart), like attachments: React Native's fetch could not send a multipart body built from a file URI (found on 2026-11-26). The browser sends the blob with fetch. Offline, or when the server has no transcription service (`TRANSCRIPTION_UNAVAILABLE`), the button says so, and typing or the keyboard's dictation still works. Nothing is queued: a recording that could not be transcribed is dropped.
5. **The audio is never kept.** The server transcribes it and forgets it; it is not stored or attached to the note. The device deletes the recording once it has the text or gives up.
6. Voice capture only ever carries what the user records on the capture sheet; mood data never goes through it ([mood](mood.md) rule 4).
