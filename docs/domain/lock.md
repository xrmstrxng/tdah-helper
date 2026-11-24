# Biometric lock

Added in Phase 7.

1. A collection, person, pet or place can be **locked** from its options ("Lock with Face ID"). The lock covers its sub-collections and every note in any of them; a note can also be locked on its own (`notes.locked`).
2. Opening a locked collection or note asks for Face ID, a fingerprint or the device passcode. One unlock opens everything locked until the app goes to the background, then it all locks again.
3. Locking and removing a lock both ask the owner first. A device with no passcode and no biometrics cannot lock anything, and the app says so.
4. Until unlocked, lists (Home, Inbox, collections, search, Recaps) show "🔒 Locked note" instead of the title and text.
5. On the web there are no biometrics: locked collections stay locked there.
6. The Markdown export asks to unlock first when anything is locked, since the export holds every note.
7. The lock is a privacy screen on the device, not encryption: locked notes still sync and are stored like any other note.
