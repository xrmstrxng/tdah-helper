export interface ComfortNoteRow {
  id: string;
  title: string | null;
  content: string | null;
  collection_name: string | null;
}

/** Live notes in live comfort collections, archived ones too (notes and collections rule 23). */
export const COMFORT_NOTES_SQL = `
  SELECT DISTINCT n.id, n.title, n.content, c.name AS collection_name
  FROM notes n
  JOIN note_collections nc ON nc.note_id = n.id AND nc.deleted_at IS NULL
  JOIN collections c ON c.id = nc.collection_id AND c.deleted_at IS NULL
  WHERE n.deleted_at IS NULL AND c.comfort = 1
  GROUP BY n.id`;
