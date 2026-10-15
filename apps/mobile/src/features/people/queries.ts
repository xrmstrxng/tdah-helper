// People are collections with model `person` (people and tags rule 3).

export interface PersonListRow {
  id: string;
  name: string | null;
}

/** Live people, by name. The tag parameter filters (rule 18); null shows everyone. */
export const PEOPLE_SQL = `
  SELECT c.id, c.name
  FROM collections c
  WHERE c.model = 'person'
    AND c.deleted_at IS NULL
    AND (?1 IS NULL OR EXISTS (
      SELECT 1 FROM collection_tags ct
      WHERE ct.collection_id = c.id AND ct.tag_id = ?1 AND ct.deleted_at IS NULL
    ))
  ORDER BY c.name COLLATE NOCASE`;

export const PERSON_FIELDS_SQL = `SELECT fields FROM collections WHERE id = ?`;

export interface FieldSuggestionRow {
  id: string;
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
  SELECT id, user_id, key, label_key, label, type, sort_order, active, creates_event
  FROM field_suggestions
  WHERE model = 'person' AND deleted_at IS NULL`;
