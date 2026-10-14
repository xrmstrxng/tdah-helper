# Offline behavior

Principle 5: **queue instead of block**. Without internet the action still happens; results arrive later.

1. Reads always come from the local SQLite database.
2. Writes go to the local database first and immediately. The user never waits for the network to save.
3. Every user action declares what it requires: `none` (works offline), `queue` (works offline, finishes when online) or `online` (needs the network). Screens read this declaration instead of checking connectivity themselves.
4. An `online` action shown while offline is disabled with a short explanation, never hidden and never a modal.
5. A small offline indicator and an "N items waiting" counter are visible while changes wait for upload. No modals.
6. If many changes have waited a long time, a discreet notice explains that they are safe on this device.
7. An upload rejected with a retryable error is retried later. A non-retryable rejection drops that change, shows a notice and lets the queue continue. The queue is never blocked forever.

| Works offline (`none`)                                                                                          | Queued until online (`queue`)                                         | Online only (`online`)                |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------- |
| Read, create, edit and delete everything; validation; reminder calculation; local notifications; search; export | Upload of changes; attachment uploads; changes reaching other devices | Sign in and sign up; account settings |
