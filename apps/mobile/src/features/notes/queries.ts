import { profileModels } from '@recto/contracts';

// Live queries on the local database. Soft-deleted rows stay on the device (Trash, sync
// tombstones), so every list filters on deleted_at explicitly.

export interface NoteListRow {
  id: string;
  title: string | null;
  content: string | null;
}

/** Notes and collections rule 2: no live membership in a collection other than the Inbox. */
const IS_IN_INBOX = `NOT EXISTS (
      SELECT 1
      FROM note_collections nc
      JOIN collections c ON c.id = nc.collection_id
      WHERE nc.note_id = n.id
        AND nc.deleted_at IS NULL
        AND c.deleted_at IS NULL
        AND (c.system_key IS NULL OR c.system_key <> 'inbox')
    )`;

/**
 * Notes and collections rule 2: the Inbox is every live, unarchived note without a live
 * membership in a collection other than the Inbox itself. Newest first.
 */
export const INBOX_NOTES_SQL = `
  SELECT n.id, n.title, n.content
  FROM notes n
  WHERE n.deleted_at IS NULL
    AND n.archived_at IS NULL
    AND ${IS_IN_INBOX}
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

export interface NoteRow extends NoteListRow {
  deleted_at: string | null;
}

export const NOTE_SQL = `SELECT id, title, content, deleted_at FROM notes WHERE id = ?`;

export interface CollectionOptionRow {
  id: string;
  name: string | null;
  system_key: string | null;
}

/** The note's live collections, shown as chips. The Inbox is implied, never a chip (rule 2). */
export const NOTE_COLLECTIONS_SQL = `
  SELECT c.id, c.name, c.system_key
  FROM note_collections nc
  JOIN collections c ON c.id = nc.collection_id
  WHERE nc.note_id = ?
    AND nc.deleted_at IS NULL
    AND c.deleted_at IS NULL
    AND (c.system_key IS NULL OR c.system_key <> 'inbox')
  ORDER BY c.sort_order, c.name`;

/** Every collection a note can be added to. */
export const COLLECTION_OPTIONS_SQL = `
  SELECT id, name, system_key
  FROM collections
  WHERE deleted_at IS NULL AND (system_key IS NULL OR system_key <> 'inbox')
  ORDER BY sort_order, name`;

/** Notes this note links to. Archived notes still show (auto-archive rule 4). */
export const NOTE_LINKS_SQL = `
  SELECT n.id, n.title, n.content
  FROM note_links l
  JOIN notes n ON n.id = l.to_note_id
  WHERE l.from_note_id = ? AND l.deleted_at IS NULL AND n.deleted_at IS NULL
  ORDER BY n.last_touched_at DESC`;

/** Notes that link to this one (rule 18). */
export const NOTE_BACKLINKS_SQL = `
  SELECT n.id, n.title, n.content
  FROM note_links l
  JOIN notes n ON n.id = l.from_note_id
  WHERE l.to_note_id = ? AND l.deleted_at IS NULL AND n.deleted_at IS NULL
  ORDER BY n.last_touched_at DESC`;

/** Notes this note could link to: every other live note, archived ones included. */
export const LINK_OPTIONS_SQL = `
  SELECT id, title, content
  FROM notes
  WHERE deleted_at IS NULL AND id <> ?
  ORDER BY last_touched_at DESC`;

export interface CollectionNoteRow extends NoteListRow {
  kind: string;
  fields: string | null;
}

/**
 * Notes in a collection. Archived notes stay here: archiving only takes notes out of the
 * Inbox (auto-archive rule 4).
 */
export const COLLECTION_NOTES_SQL = `
  SELECT n.id, n.title, n.content, n.kind, n.fields
  FROM note_collections nc
  JOIN notes n ON n.id = nc.note_id
  WHERE nc.collection_id = ? AND nc.deleted_at IS NULL AND n.deleted_at IS NULL
  ORDER BY n.last_touched_at DESC`;

export interface ShortcutCollectionRow {
  id: string;
  name: string | null;
  system_key: string | null;
  model: string;
}

/** What `#name` and `@name` can point to: every live collection and person. */
export const SHORTCUT_COLLECTIONS_SQL = `
  SELECT id, name, system_key, model FROM collections WHERE deleted_at IS NULL`;

/** What `[[title]]` can point to. */
export const SHORTCUT_NOTES_SQL = `
  SELECT id, title, content FROM notes WHERE deleted_at IS NULL AND id <> ?`;

export interface SearchableNoteRow extends NoteListRow {
  kind: string;
  fields: string | null;
}

const SEARCHABLE_COLUMNS = 'n.id, n.title, n.content, n.kind, n.fields';

/** Every live note, archived ones included: search and views still find them (auto-archive rule 4). */
export const LIVE_NOTES_SQL = `
  SELECT ${SEARCHABLE_COLUMNS} FROM notes n
  WHERE n.deleted_at IS NULL
  ORDER BY n.last_touched_at DESC`;

export interface FilterableNoteRow extends SearchableNoteRow {
  /** Comma separated ids of the live collections holding the note. */
  collection_ids: string | null;
  /** Comma separated models of those collections, in the same order. */
  collection_models: string | null;
  /** The parents of those collections and their models: a section counts for its profile. */
  parent_ids: string | null;
  parent_models: string | null;
  /** Comma separated ids of the tags on those collections. */
  tag_ids: string | null;
  starts_at: string | null;
  all_day: number | null;
  done_at: string | null;
  last_touched_at: string;
  priority: string;
  rating: number | null;
  favorite: number | null;
}

/**
 * Every live note with what the search filters and the order read. A postponed occurrence
 * gives the note the day it comes back (scheduling rule 20), like the agenda does. (notes and collections rule 43): its
 * collections, their tags, and its first live event.
 */
export const FILTERABLE_NOTES_SQL = `
  SELECT ${SEARCHABLE_COLUMNS},
    (SELECT group_concat(nc.collection_id) FROM note_collections nc
     JOIN collections c ON c.id = nc.collection_id AND c.deleted_at IS NULL
     WHERE nc.note_id = n.id AND nc.deleted_at IS NULL) AS collection_ids,
    (SELECT group_concat(c.model) FROM note_collections nc
     JOIN collections c ON c.id = nc.collection_id AND c.deleted_at IS NULL
     WHERE nc.note_id = n.id AND nc.deleted_at IS NULL) AS collection_models,
    (SELECT group_concat(p.id) FROM note_collections nc
     JOIN collections c ON c.id = nc.collection_id AND c.deleted_at IS NULL
     JOIN collections p ON p.id = c.parent_id AND p.deleted_at IS NULL
     WHERE nc.note_id = n.id AND nc.deleted_at IS NULL) AS parent_ids,
    (SELECT group_concat(p.model) FROM note_collections nc
     JOIN collections c ON c.id = nc.collection_id AND c.deleted_at IS NULL
     JOIN collections p ON p.id = c.parent_id AND p.deleted_at IS NULL
     WHERE nc.note_id = n.id AND nc.deleted_at IS NULL) AS parent_models,
    (SELECT group_concat(ct.tag_id) FROM note_collections nc
     JOIN collection_tags ct ON ct.collection_id = nc.collection_id AND ct.deleted_at IS NULL
     WHERE nc.note_id = n.id AND nc.deleted_at IS NULL) AS tag_ids,
    COALESCE(o.snoozed_until, e.starts_at) AS starts_at, e.all_day, e.done_at,
    n.last_touched_at, n.priority, n.rating, n.favorite
  FROM notes n
  LEFT JOIN events e ON e.id = (
    SELECT id FROM events WHERE note_id = n.id AND deleted_at IS NULL ORDER BY starts_at LIMIT 1
  )
  LEFT JOIN event_occurrences o ON o.id = (
    SELECT id FROM event_occurrences
    WHERE event_id = e.id AND deleted_at IS NULL AND done_at IS NULL AND snoozed_until IS NOT NULL
    ORDER BY snoozed_until DESC LIMIT 1
  )
  WHERE n.deleted_at IS NULL
  ORDER BY n.last_touched_at DESC`;

const PROFILE_MODELS_SQL = profileModels.map((model) => `'${model}'`).join(', ');

export interface FilterCollectionRow {
  id: string;
  label: string;
  model: string;
  /** Live notes on the page or in its sections: ranks the busiest people and places. */
  noteCount: number;
}

/**
 * Everything a filter can name, by name: people, places and the user's collections. Not the
 * Inbox, not profile sections (they count for their profile).
 */
export const FILTER_COLLECTIONS_SQL = `
  SELECT c.id, c.name AS label, c.model,
    (SELECT count(*) FROM note_collections nc
     JOIN notes n ON n.id = nc.note_id AND n.deleted_at IS NULL
     LEFT JOIN collections s ON s.id = nc.collection_id
     WHERE nc.deleted_at IS NULL AND (nc.collection_id = c.id OR s.parent_id = c.id)) AS noteCount
  FROM collections c
  LEFT JOIN collections p ON p.id = c.parent_id
  WHERE c.deleted_at IS NULL
    AND c.system_key IS NULL
    AND (p.id IS NULL OR p.model NOT IN (${PROFILE_MODELS_SQL}))
  ORDER BY c.name COLLATE NOCASE`;

export interface FilterTagRow {
  id: string;
  label: string;
}

export const FILTER_TAGS_SQL = `
  SELECT id, name AS label FROM tags WHERE deleted_at IS NULL ORDER BY name COLLATE NOCASE`;

/** This week: notes touched since the given time. */
export const TOUCHED_SINCE_SQL = `
  SELECT ${SEARCHABLE_COLUMNS} FROM notes n
  WHERE n.deleted_at IS NULL AND n.last_touched_at >= ?
  ORDER BY n.last_touched_at DESC`;

/** Live memberships in live collections, with up to two parents (depth is at most 3). */
const NOTES_IN_COLLECTIONS = `
  FROM notes n
  JOIN note_collections nc ON nc.note_id = n.id AND nc.deleted_at IS NULL
  JOIN collections c ON c.id = nc.collection_id AND c.deleted_at IS NULL
  LEFT JOIN collections p ON p.id = c.parent_id
  LEFT JOIN collections gp ON gp.id = p.parent_id
  WHERE n.deleted_at IS NULL`;

/** About people: notes on a person's page or in one of their sections. */
export const ABOUT_PEOPLE_SQL = `
  SELECT DISTINCT ${SEARCHABLE_COLUMNS}, n.last_touched_at ${NOTES_IN_COLLECTIONS}
    AND (c.model = 'person' OR p.model = 'person' OR gp.model = 'person')
  ORDER BY n.last_touched_at DESC`;

/** Lists: items of every checklist. */
export const CHECKLIST_ITEMS_SQL = `
  SELECT DISTINCT ${SEARCHABLE_COLUMNS}, n.last_touched_at ${NOTES_IN_COLLECTIONS}
    AND c.model = 'checklist'
  ORDER BY n.last_touched_at DESC`;

export interface InboxCandidateRow {
  id: string;
  last_touched_at: string;
}

/**
 * Inbox notes not archived yet, oldest first: what auto-archive checks on open and what the
 * review goes through.
 */
export const INBOX_CANDIDATES_SQL = `
  SELECT n.id, n.last_touched_at
  FROM notes n
  WHERE n.deleted_at IS NULL
    AND n.archived_at IS NULL
    AND ${IS_IN_INBOX}
  ORDER BY n.last_touched_at ASC`;

export interface CaptureCollectionRow extends CollectionOptionRow {
  model: string;
}

/**
 * Collections a new note can go in: people and other profiles for "About", the rest as
 * Spaces. Sections inside a profile stay on the profile's page (people rule 19).
 */
export const CAPTURE_COLLECTIONS_SQL = `
  SELECT c.id, c.name, c.system_key, c.model
  FROM collections c
  LEFT JOIN collections p ON p.id = c.parent_id
  WHERE c.deleted_at IS NULL
    AND (c.system_key IS NULL OR c.system_key <> 'inbox')
    AND (p.id IS NULL OR p.model NOT IN (${PROFILE_MODELS_SQL}))
  ORDER BY c.sort_order, c.name`;

export const NOTE_PRIORITY_SQL = `SELECT priority FROM notes WHERE id = ?`;
export const NOTE_RATING_SQL = `SELECT rating FROM notes WHERE id = ?`;
export const NOTE_FAVORITE_SQL = `SELECT favorite FROM notes WHERE id = ?`;

/** Home's "Fav recap" picks one of these a day (rule 48). */
export const FAVORITE_NOTES_SQL = `
  SELECT n.id, n.title, n.content FROM notes n
  WHERE n.deleted_at IS NULL AND n.favorite = 1
  ORDER BY n.last_touched_at DESC`;

/** Home's "Important, no date" (rule 48): Important notes without a live event, newest first. */
export const IMPORTANT_UNDATED_SQL = `
  SELECT n.id, n.title, n.content FROM notes n
  WHERE n.deleted_at IS NULL AND n.archived_at IS NULL AND n.priority = 'high'
    AND NOT EXISTS (SELECT 1 FROM events e WHERE e.note_id = n.id AND e.deleted_at IS NULL)
  ORDER BY n.last_touched_at DESC
  LIMIT ?`;
