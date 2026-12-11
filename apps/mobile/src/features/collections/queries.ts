import { profileModels } from '@recto/contracts';

// Live queries for collections. People, pets and places are collections too (profiles), but
// they have their own screens, so the collection screens leave them out.

export interface CollectionRow {
  id: string;
  parent_id: string | null;
  name: string | null;
  system_key: string | null;
  model: string;
  pinned: number;
  sort_order: number;
  default_priority: string | null;
  offline_attachments: number;
  locked: number;
  comfort: number;
  resurfacing: number;
}

const COLLECTION_COLUMNS =
  'id, parent_id, name, system_key, model, pinned, sort_order, default_priority, offline_attachments, locked, comfort, resurfacing';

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

export interface SpaceProfileRow {
  model: string;
  name: string | null;
}

const PROFILE_MODELS_SQL = profileModels.map((model) => `'${model}'`).join(', ');

/** Every live profile by model, for the People, Pets and Places rows of Spaces. */
export const SPACE_PROFILES_SQL = `
  SELECT model, name
  FROM collections
  WHERE deleted_at IS NULL AND parent_id IS NULL AND model IN (${PROFILE_MODELS_SQL})
  ORDER BY name COLLATE NOCASE`;

export interface SpaceCollectionRow {
  id: string;
  name: string | null;
  system_key: string | null;
  note_count: number;
  child_names: string | null;
}

/**
 * Top-level collections other than profiles and the Inbox, with their live note count and
 * the names of their sub-collections, pinned first (notes and collections rule 11).
 */
export const SPACE_COLLECTIONS_SQL = `
  SELECT c.id, c.name, c.system_key,
    (SELECT count(*) FROM note_collections nc JOIN notes n ON n.id = nc.note_id
     WHERE nc.collection_id = c.id AND nc.deleted_at IS NULL AND n.deleted_at IS NULL)
      AS note_count,
    (SELECT group_concat(child.name, ', ') FROM collections child
     WHERE child.parent_id = c.id AND child.deleted_at IS NULL) AS child_names
  FROM collections c
  WHERE c.deleted_at IS NULL
    AND c.parent_id IS NULL
    AND c.model NOT IN (${PROFILE_MODELS_SQL})
    AND (c.system_key IS NULL OR c.system_key <> 'inbox')
  ORDER BY c.pinned DESC, c.sort_order, c.name`;
