// Live queries for collections. People are collections too (model `person`), but they have
// their own screens, so the collection screens leave them out.

export interface CollectionRow {
  id: string;
  parent_id: string | null;
  name: string | null;
  system_key: string | null;
  model: string;
  pinned: number;
  sort_order: number;
}

const COLLECTION_COLUMNS = 'id, parent_id, name, system_key, model, pinned, sort_order';

/** Every live collection: the tree rules in `core` need all of them, people included. */
export const LIVE_COLLECTIONS_SQL = `
  SELECT ${COLLECTION_COLUMNS}
  FROM collections
  WHERE deleted_at IS NULL
  ORDER BY sort_order, name`;

export interface TrashedCollectionRow {
  id: string;
  name: string | null;
  system_key: string | null;
  deleted_at: string;
}

/**
 * Collections in Trash, one row per deletion: sub-collections deleted together with their
 * parent come back with it, so only the top of each deleted subtree is listed.
 */
export const TRASHED_COLLECTIONS_SQL = `
  SELECT c.id, c.name, c.system_key, c.deleted_at
  FROM collections c
  LEFT JOIN collections parent ON parent.id = c.parent_id
  WHERE c.deleted_at IS NOT NULL
    AND (parent.id IS NULL OR parent.deleted_at IS NULL OR parent.deleted_at <> c.deleted_at)
  ORDER BY c.deleted_at DESC`;

/** Collections carrying a tag, for the Browse filter (people and tags rule 18). */
export const TAGGED_COLLECTION_IDS_SQL = `
  SELECT collection_id AS id FROM collection_tags WHERE tag_id = ? AND deleted_at IS NULL`;
