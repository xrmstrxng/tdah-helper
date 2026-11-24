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

/** Uploaded attachments on notes in a collection that keeps images offline (rule 9). */
export const OFFLINE_ATTACHMENTS_SQL = `SELECT a.id, a.note_id, a.storage_key, a.mime_type,
    a.size_bytes, a.width, a.height, a.status
  FROM attachments a
  WHERE a.deleted_at IS NULL
    AND a.storage_key IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM note_collections nc
      JOIN collections c ON c.id = nc.collection_id
      WHERE nc.note_id = a.note_id
        AND nc.deleted_at IS NULL
        AND c.deleted_at IS NULL
        AND c.offline_attachments = 1
    )
  ORDER BY a.created_at, a.id`;

/** Attachments whose file has not reached the storage yet (any device's; only one has it). */
export const PENDING_UPLOADS_SQL = `SELECT ${COLUMNS} FROM attachments
  WHERE status = 'pending' AND storage_key IS NULL AND deleted_at IS NULL
  ORDER BY created_at, id`;
