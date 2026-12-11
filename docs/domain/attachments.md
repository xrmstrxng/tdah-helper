# Attachments

Added in Phase 7.

1. An attachment is one image on one note, picked from the photo library or taken with the camera, on the capture sheet (attached once the note is saved) or on the note. A note can have any number of them. Lists show a 📎 count, never thumbnails.
2. Only JPEG, PNG, WebP and HEIC images can be attached. Anything else is refused with `UNSUPPORTED_MEDIA_TYPE`.
3. The device compresses an image before upload: its longest side becomes at most 2048 px and it is saved as JPEG (quality 0.8), so HEIC photos arrive as JPEG. A file still larger than **10 MB** is refused with `ATTACHMENT_TOO_LARGE`, on the device before it is kept and again by the API.
4. Adding an attachment works offline: its row syncs like any other (status `pending`) and the file uploads once the device is online. After the upload, the row gets its `storage_key` and status `uploaded`. Only the device that added it has the file, so only that device uploads it. A refusal that will never change (too large, wrong type) sets status `failed`; being offline, a server error or an expired URL just waits for the next try (when the connection comes back, the app returns to the foreground or another image is added).
5. A file lives at `users/<user id>/attachments/<attachment id>` in object storage. A device can only point a row at that key; any other key is rejected (`FORBIDDEN`). Asking for an upload URL for someone else's attachment answers `ATTACHMENT_NOT_FOUND`.
6. Adding or removing an attachment touches the note ([auto-archive](auto-archive.md) rule 1).
7. Removing an attachment moves it to Trash. When it leaves Trash for good, after 30 days ([notes and collections](notes-and-collections.md) rule 25), its file is deleted too. A note purged from Trash takes its attachments and their files with it.
8. A device reads a file through a download URL valid for an hour, only for one of the user's live, uploaded attachments (otherwise `ATTACHMENT_NOT_FOUND`). The note shows its images; an image not on the device shows "Available when online" while offline. Images seen once stay in the image cache.
9. A collection marked **Keep images offline** (`offline_attachments`) downloads the images of its notes to the device as soon as they are uploaded, so they show without a connection.
