// Profiles are collections with model `person`, `pet` or `place` (people and tags rules 3
// and 24). Queries take the model as a parameter.

export interface PersonListRow {
  id: string;
  name: string | null;
  note_count: number;
}

/**
 * Live profiles of one model (?2), by name, with how many live notes are on their page. The
 * tag parameter (?1) filters (rule 18); null shows everyone.
 */
export const PEOPLE_SQL = `
  SELECT c.id, c.name,
    (SELECT count(*) FROM note_collections nc JOIN notes n ON n.id = nc.note_id
     WHERE nc.collection_id = c.id AND nc.deleted_at IS NULL AND n.deleted_at IS NULL)
      AS note_count
  FROM collections c
  WHERE c.model = ?2
    AND c.deleted_at IS NULL
    AND (?1 IS NULL OR EXISTS (
      SELECT 1 FROM collection_tags ct
      WHERE ct.collection_id = c.id AND ct.tag_id = ?1 AND ct.deleted_at IS NULL
    ))
  ORDER BY c.name COLLATE NOCASE`;

export const PERSON_FIELDS_SQL = `SELECT fields, model FROM collections WHERE id = ?`;

export interface FieldSuggestionRow {
  id: string;
  model: string;
  user_id: string | null;
  key: string;
  label_key: string | null;
  label: string | null;
  type: string;
  sort_order: number | null;
  active: number | null;
  creates_event: number | null;
}

export const PERSON_FIELD_SUGGESTIONS_SQL = `
  SELECT id, model, user_id, key, label_key, label, type, sort_order, active, creates_event
  FROM field_suggestions
  WHERE model = ? AND deleted_at IS NULL`;
