import {
  AppError,
  ATTACHMENT_MAX_BYTES,
  attachmentRowSchema,
  type AttachmentStatus,
} from '@recto/contracts';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';
import { touchNote } from '../../shared/notes/touch-note';
import { keepFile, removeLocalFile } from '../../shared/attachments/attachment-files';
import type { PickedImage } from './pick-image';

/**
 * Adds a compressed image to a note, offline (attachments rule 4): the file is kept on the
 * device and the row starts `pending`; the upload queue sends it later. Touches the note
 * (rule 6). Throws ATTACHMENT_TOO_LARGE for a file over 10 MB (rule 3).
 */
export async function addAttachment(
  db: CommonPowerSyncDatabase,
  noteId: string,
  image: PickedImage,
  now: Date,
): Promise<string> {
  const id = generateId();
  const size = await keepFile(id, image.uri);
  if (size > ATTACHMENT_MAX_BYTES) {
    removeLocalFile(id);
    throw new AppError('ATTACHMENT_TOO_LARGE');
  }
  const at = now.toISOString();
  const row = attachmentRowSchema.parse({
    note_id: noteId,
    mime_type: 'image/jpeg',
    size_bytes: size,
    width: image.width,
    height: image.height,
    created_at: at,
    updated_at: at,
  });
  await db.writeTransaction(async (tx) => {
    await tx.execute(
      `INSERT INTO attachments (id, note_id, storage_key, mime_type, size_bytes, width, height,
         status, created_at, updated_at)
       VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        row.note_id,
        row.mime_type,
        row.size_bytes,
        row.width,
        row.height,
        row.status,
        row.created_at,
        row.updated_at,
      ],
    );
    await touchNote(tx, noteId, now);
  });
  return id;
}

/** Moves an attachment to Trash (rule 7) and touches its note (rule 6). */
export async function removeAttachment(
  db: CommonPowerSyncDatabase,
  attachmentId: string,
  noteId: string,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    await tx.execute('UPDATE attachments SET deleted_at = ?, updated_at = ? WHERE id = ?', [
      at,
      at,
      attachmentId,
    ]);
    await touchNote(tx, noteId, now);
  });
}

export interface UploadResult {
  status: Exclude<AttachmentStatus, 'pending'>;
  /** Only when the file reached the storage. */
  storageKey: string | null;
}

/** Records the upload's outcome. */
export async function setUploadStatus(
  db: CommonPowerSyncDatabase,
  attachmentId: string,
  { status, storageKey }: UploadResult,
  now: Date,
): Promise<void> {
  await db.execute(
    'UPDATE attachments SET status = ?, storage_key = COALESCE(?, storage_key), updated_at = ? WHERE id = ?',
    [status, storageKey, now.toISOString(), attachmentId],
  );
}
