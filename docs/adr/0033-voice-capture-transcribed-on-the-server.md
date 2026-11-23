# 0033. Voice capture recorded in the app and transcribed on the server

- Status: Accepted
- Date: 2026-11-23

## Context

The maintainer wants a visible record button on capture: say "consulta amanhã 9h" and see it as text, without remembering the keyboard's dictation key. The text then goes through the usual date reading (scheduling rules 18 and 28), so it becomes the note "Consulta" with its date.

The app is tested in Expo Go on an iPhone. Expo Go does not include a native speech recognition module, and a development build for an iPhone needs an Apple Developer account, which the maintainer does not have.

## Options considered

- **Record audio in the app (Expo Go includes audio recording), upload it, transcribe it on the project's own server with a self-hosted Whisper model, and return the text** (chosen). Works in Expo Go today; the audio never goes to a third party.
- **On-device speech recognition** (the phone's own engine through a native module): private, instant and offline, but needs a development build. Kept as the next step once a development build exists; the button stays the same.
- **A hosted transcription API**: least work, but costs per minute and sends personal audio to another company, against "your data is yours".

## Decision

Voice capture records in the app and transcribes on the self-hosted server with Whisper. It is built in Phase 7, with attachments, since both upload files. When a development build exists, on-device recognition replaces the upload behind the same button.

## Consequences

- Voice capture needs a connection to the server; offline, the record button explains that and the keyboard's dictation still works.
- The server gains a transcription service (a Whisper container), which needs a reasonable CPU and is slower than on-device recognition.
- Whether the audio is kept with the note is decided with attachments in Phase 7.
