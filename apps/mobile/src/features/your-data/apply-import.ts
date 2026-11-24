import {
  ATTACHMENT_MAX_BYTES,
  collectionModelSchema,
  collectionRowSchema,
  NOTE_CONTENT_MAX,
  NOTE_TITLE_MAX,
  noteRowSchema,
  prioritySchema,
} from '@recto/contracts';
import {
  MAX_COLLECTION_DEPTH,
  type ImportCollection,
  type ImportNote,
  type parseMarkdownImport,
} from '@recto/core';
import type { CommonPowerSyncDatabase, LockContext } from '@powersync/common';
import type { TFunction } from 'i18next';
import { keepBytes } from '../../shared/attachments/attachment-files';
import { getCollectionName } from '../../shared/collections/collection-name';
import { generateId } from '../../shared/ids/generate-id';
import { attachPair } from '../../shared/sync/pair-rows';

export interface ImportSummary {
  notes: number;
  collections: number;
  images: number;
}

export interface ImportArchive {
  parsed: ReturnType<typeof parseMarkdownImport>;
  /** Image bytes by their lower-case path in the zip. */
  images: ReadonlyMap<string, Uint8Array>;
}

type KeptImages = Map<string, { id: string; size: number }[]>;

const PROFILE_MODELS = new Set(['person', 'pet', 'place']);

/** Settings of a folder that only appears in note paths. */
const DEFAULT_SETTINGS: NonNullable<ImportCollection['settings']> = {
  systemKey: null,
  model: 'notes',
  emoji: null,
  color: null,
  fields: {},
  defaultPriority: null,
  pinned: false,
  comfort: false,
  resurfacing: false,
  offlineAttachments: false,
  locked: false,
};

const isTimestamp = (value: string | null): value is string =>
  value !== null && value.includes('T') && !Number.isNaN(Date.parse(value));

/** Rule 8: an import never nests deeper than collections allow; deeper folders join their ancestor. */
const clampPath = (path: string) => path.split('/').slice(0, MAX_COLLECTION_DEPTH).join('/');

/** The user's live collections by folder path ("work/projects"), lower case. */
async function loadExistingPaths(tx: LockContext, t: TFunction): Promise<Map<string, string>> {
  const rows = await tx.getAll<{
    id: string;
    parent_id: string | null;
    name: string | null;
    system_key: string | null;
  }>('SELECT id, parent_id, name, system_key FROM collections WHERE deleted_at IS NULL');
  const byId = new Map(rows.map((row) => [row.id, row]));
  const pathOf = (id: string, depth = 0): string => {
    const row = byId.get(id);
    if (!row || depth > MAX_COLLECTION_DEPTH) return '';
    const name = getCollectionName(row, t);
    return row.parent_id ? `${pathOf(row.parent_id, depth + 1)}/${name}` : name;
  };
  return new Map(rows.map((row) => [pathOf(row.id).toLowerCase(), row.id]));
}

function toCollectionRow(collection: ImportCollection, parentId: string | null, at: string) {
  const settings = { ...DEFAULT_SETTINGS, ...collection.settings };
  const model = collectionModelSchema.catch('notes').parse(settings.model);
  return collectionRowSchema.parse({
    ...settings,
    name: collection.name.slice(0, 100),
    parent_id: parentId,
    // People, pets and places stay at the top level.
    model: parentId !== null && PROFILE_MODELS.has(model) ? 'notes' : model,
    default_priority: prioritySchema.nullable().catch(null).parse(settings.defaultPriority),
    offline_attachments: settings.offlineAttachments,
    created_at: at,
    updated_at: at,
  });
}

async function insertCollection(
  tx: LockContext,
  collection: ImportCollection,
  parentId: string | null,
  at: string,
): Promise<string> {
  const row = toCollectionRow(collection, parentId, at);
  const id = generateId();
  const flag = (value: boolean) => (value ? 1 : 0);
  await tx.execute(
    `INSERT INTO collections (id, parent_id, model, name, emoji, color, fields, default_priority,
       sort_order, pinned, comfort, resurfacing, offline_attachments, locked, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      row.parent_id,
      row.model,
      row.name,
      row.emoji,
      row.color,
      JSON.stringify(row.fields),
      row.default_priority,
      flag(row.pinned),
      flag(row.comfort),
      flag(row.resurfacing),
      flag(row.offline_attachments),
      flag(row.locked),
      at,
      at,
    ],
  );
  return id;
}

/** Reuses collections with the same folder and creates the rest, parents first (rule 8). */
async function importCollections(
  tx: LockContext,
  collections: readonly ImportCollection[],
  t: TFunction,
  at: string,
): Promise<{ ids: Map<string, string>; created: number }> {
  const ids = await loadExistingPaths(tx, t);
  let created = 0;
  for (const collection of collections) {
    const key = collection.path.toLowerCase();
    if (ids.has(key) || collection.path.split('/').length > MAX_COLLECTION_DEPTH) continue;
    const parentId = collection.parentPath
      ? (ids.get(collection.parentPath.toLowerCase()) ?? null)
      : null;
    ids.set(key, await insertCollection(tx, collection, parentId, at));
    created += 1;
  }
  return { ids, created };
}

function toNoteRow(note: ImportNote, at: string) {
  const created = isTimestamp(note.createdAt) ? note.createdAt : at;
  const updated = isTimestamp(note.updatedAt) ? note.updatedAt : created;
  const title = note.title?.trim().slice(0, NOTE_TITLE_MAX) ?? '';
  return noteRowSchema.parse({
    kind: note.kind,
    title: title === '' ? null : title,
    content: note.content.slice(0, NOTE_CONTENT_MAX),
    priority: note.priority,
    fields: note.fields,
    archived_at: isTimestamp(note.archivedAt) ? note.archivedAt : null,
    last_touched_at: updated,
    created_at: created,
    updated_at: updated,
  });
}

interface NoteContext {
  collectionIds: ReadonlyMap<string, string>;
  keptImages: KeptImages;
  now: Date;
}

/** One file as a new note, in its collections, with its images (rules 9 and 10). */
async function importNote(tx: LockContext, note: ImportNote, context: NoteContext) {
  const at = context.now.toISOString();
  const row = toNoteRow(note, at);
  const id = generateId();
  await tx.execute(
    `INSERT INTO notes (id, kind, title, content, fields, priority, sort_order, locked,
       archived_at, last_touched_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?)`,
    [
      id,
      row.kind,
      row.title,
      row.content,
      JSON.stringify(row.fields),
      row.priority,
      row.archived_at,
      row.last_touched_at,
      row.created_at,
      row.updated_at,
    ],
  );
  for (const path of new Set(note.collectionPaths.map(clampPath))) {
    const collectionId = context.collectionIds.get(path.toLowerCase());
    if (collectionId) await attachPair(tx, 'note_collections', [id, collectionId], context.now);
  }
  const images = context.keptImages.get(note.path) ?? [];
  for (const image of images) {
    await tx.execute(
      `INSERT INTO attachments (id, note_id, storage_key, mime_type, size_bytes, width, height,
         status, created_at, updated_at)
       VALUES (?, ?, NULL, 'image/jpeg', ?, NULL, NULL, 'pending', ?, ?)`,
      [image.id, id, image.size, at, at],
    );
  }
  return { id, images: images.length };
}

/** Image files first: rows only ever point at files that exist (rule 10). */
function keepImages(archive: ImportArchive): KeptImages {
  const kept: KeptImages = new Map();
  for (const note of archive.parsed.notes) {
    for (const path of note.attachmentPaths) {
      const bytes = archive.images.get(path.toLowerCase());
      if (!bytes || bytes.length > ATTACHMENT_MAX_BYTES) continue;
      const id = generateId();
      kept.set(note.path, [...(kept.get(note.path) ?? []), { id, size: keepBytes(id, bytes) }]);
    }
  }
  return kept;
}

/**
 * Adds an import to the local database (export and import rules 7 to 11); it syncs like
 * anything typed. Collections with the same folder are reused; notes, links and images are
 * always new, so importing twice makes copies.
 */
export async function applyImport(
  db: CommonPowerSyncDatabase,
  archive: ImportArchive,
  t: TFunction,
  now: Date,
): Promise<ImportSummary> {
  const keptImages = keepImages(archive);
  const summary: ImportSummary = { notes: archive.parsed.notes.length, collections: 0, images: 0 };
  await db.writeTransaction(async (tx) => {
    const collections = await importCollections(
      tx,
      archive.parsed.collections,
      t,
      now.toISOString(),
    );
    summary.collections = collections.created;
    const noteIds = new Map<string, string>();
    for (const note of archive.parsed.notes) {
      const imported = await importNote(tx, note, {
        collectionIds: collections.ids,
        keptImages,
        now,
      });
      noteIds.set(note.path, imported.id);
      summary.images += imported.images;
    }
    for (const note of archive.parsed.notes) {
      const from = noteIds.get(note.path);
      for (const to of note.linkPaths.flatMap((path) => noteIds.get(path) ?? [])) {
        if (from && from !== to) await attachPair(tx, 'note_links', [from, to], now);
      }
    }
  });
  return summary;
}
