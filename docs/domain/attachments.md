# Attachments

Added in Phase 7.

1. An attachment is one image on one note. A note can have any number of them. Lists show a 📎 count, never thumbnails.
2. Only JPEG, PNG, WebP and HEIC images can be attached. Anything else is refused with `UNSUPPORTED_MEDIA_TYPE`.
3. The device compresses an image before upload. A file still larger than **10 MB** is refused with `ATTACHMENT_TOO_LARGE`.
4. Adding an attachment works offline: its row syncs like any other (status `pending`) and the file uploads once the device is online. After the upload, the row gets its `storage_key` and status `uploaded`.
5. A file lives at `users/<user id>/attachments/<attachment id>` in object storage. A device can only point a row at that key; any other key is rejected (`FORBIDDEN`). Asking for an upload URL for someone else's attachment answers `ATTACHMENT_NOT_FOUND`.
6. Adding or removing an attachment touches the note ([auto-archive](auto-archive.md) rule 1).
7. Removing an attachment moves it to Trash. When it leaves Trash for good, after 30 days ([notes and collections](notes-and-collections.md) rule 25), its file is deleted too. A note purged from Trash takes its attachments and their files with it.
