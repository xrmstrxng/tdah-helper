export interface TagRow {
  id: string;
  name: string;
}

/** Live tags, by name. */
export const TAGS_SQL = `
  SELECT id, name FROM tags WHERE deleted_at IS NULL ORDER BY name COLLATE NOCASE`;

/** Tags on one person or collection (people and tags rule 16). */
export const COLLECTION_TAGS_SQL = `
  SELECT t.id, t.name
  FROM collection_tags ct
  JOIN tags t ON t.id = ct.tag_id
  WHERE ct.collection_id = ? AND ct.deleted_at IS NULL AND t.deleted_at IS NULL
  ORDER BY t.name COLLATE NOCASE`;
