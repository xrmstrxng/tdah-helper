// Live queries on the local database. Soft-deleted rows stay on the device (Trash, sync
// tombstones), so every list filters on deleted_at explicitly.

export interface NoteListRow {
  id: string;
  title: string | null;
  content: string | null;
}

/**
 * Notes and collections rule 2: the Inbox is every live, unarchived note without a live
 * membership in a collection other than the Inbox itself. Newest first.
 */
export const INBOX_NOTES_SQL = `
  SELECT n.id, n.title, n.content
  FROM notes n
  WHERE n.deleted_at IS NULL
    AND n.archived_at IS NULL
    AND NOT EXISTS (
      SELECT 1
      FROM note_collections nc
      JOIN collections c ON c.id = nc.collection_id
      WHERE nc.note_id = n.id
        AND nc.deleted_at IS NULL
        AND c.deleted_at IS NULL
        AND (c.system_key IS NULL OR c.system_key <> 'inbox')
    )
  ORDER BY n.last_touched_at DESC`;

/** Trash, most recently deleted first. */
export const TRASH_NOTES_SQL = `
  SELECT id, title, content
  FROM notes
  WHERE deleted_at IS NOT NULL
  ORDER BY deleted_at DESC`;

/** The user's name for the Inbox, if they renamed it (rule 14). */
export const INBOX_NAME_SQL = `
  SELECT name FROM collections WHERE system_key = 'inbox' AND deleted_at IS NULL LIMIT 1`;
