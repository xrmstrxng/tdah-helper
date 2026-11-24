export interface AttachmentListRow {
  id: string;
  note_id: string;
  storage_key: string | null;
  mime_type: string;
  size_bytes: number;
  width: number | null;
  height: number | null;
  status: string;
}

const COLUMNS = 'id, note_id, storage_key, mime_type, size_bytes, width, height, status';

/** A note's live attachments, oldest first. */
export const NOTE_ATTACHMENTS_SQL = `SELECT ${COLUMNS} FROM attachments
  WHERE note_id = ? AND deleted_at IS NULL
  ORDER BY created_at, id`;

/** Attachments whose file has not reached the storage yet (any device's; only one has it). */
export const PENDING_UPLOADS_SQL = `SELECT ${COLUMNS} FROM attachments
  WHERE status = 'pending' AND storage_key IS NULL AND deleted_at IS NULL
  ORDER BY created_at, id`;
