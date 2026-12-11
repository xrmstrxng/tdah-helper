export interface ResurfacingNoteRow {
  id: string;
  title: string | null;
  content: string | null;
}

/** Notes in live collections marked for resurfacing, archived ones too (reminders rule 16). */
export const RESURFACING_POOL_SQL = `
  SELECT DISTINCT n.id, n.title, n.content
  FROM notes n
  JOIN note_collections nc ON nc.note_id = n.id AND nc.deleted_at IS NULL
  JOIN collections c ON c.id = nc.collection_id AND c.deleted_at IS NULL
  WHERE n.deleted_at IS NULL AND c.resurfacing = 1`;
