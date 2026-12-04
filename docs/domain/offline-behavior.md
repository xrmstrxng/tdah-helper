# Offline behavior

Principle 5: **queue instead of block**. Without internet the action still happens; results arrive later.

1. Reads always come from the local SQLite database.
2. Writes go to the local database first and immediately. The user never waits for the network to save.
3. Every user action declares what it requires: `none` (works offline), `queue` (works offline, finishes when online) or `online` (needs the network). Screens read this declaration instead of checking connectivity themselves.
4. An `online` action shown while offline is disabled with a short explanation, never hidden and never a modal.
5. A small line shows "Offline, saved on this device" and "N changes waiting to sync" while that is true, on Browse, the Inbox and the capture screen. It never flashes during the first connection. No modals.
   - Signing out erases the device's data; when changes are still waiting, the account section says how many would be lost.
   - Deleting the account (Profile > "Delete account") asks for the password again and needs the server: it erases everything there, then this device, for good. The sheet suggests exporting first. Asked by the maintainer on 2026-12-04 (the App Store requires it).
6. If many changes have waited a long time, a discreet notice explains that they are safe on this device.
7. An upload rejected with a retryable error is retried later. A non-retryable rejection drops that change, shows a notice and lets the queue continue. The queue is never blocked forever.

| Works offline (`none`)                                                                                          | Queued until online (`queue`)                                         | Online only (`online`)                                                                          |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Read, create, edit and delete everything; validation; reminder calculation; local notifications; search; export | Upload of changes; attachment uploads; changes reaching other devices | Sign in and sign up; account settings; account deletion; voice capture (the server transcribes) |

## Added in Phase 4

- "Offline" shows only after the connection has been down for 5 seconds, so reopening the app never flashes it while the connection comes back.
