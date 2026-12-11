import {
  AppError,
  collectionModelSchema,
  noteRowSchema,
  systemCollectionKeySchema,
  prioritySchema,
  ratingSchema,
  type NoteKind,
  type NoteRow,
  type Priority,
} from '@recto/contracts';
import { calculateCreationPriority, getNoteKindForCollection } from '@recto/core';
import type { CommonPowerSyncDatabase, LockContext } from '@powersync/common';
import { insertCollection } from '../../shared/collections/insert-collection';
import { generateId } from '../../shared/ids/generate-id';
import { touchNote } from '../../shared/notes/touch-note';
import { attachPair, detachPair } from '../../shared/sync/pair-rows';
import type { CaptureSuggestion, CapturePlan } from './capture-shortcuts';
import { parseFields } from './note-fields';

/** The capture draft lives in one local-only row. */
const CAPTURE_DRAFT_ID = 'capture';

export interface NoteInput {
  title: string;
  content: string;
}

export interface Draft {
  title: string;
  content: string;
}

async function loadKindFor(tx: LockContext, collectionId: string): Promise<NoteKind> {
  const collection = await tx.getOptional<{ model: string; system_key: string | null }>(
    'SELECT model, system_key FROM collections WHERE id = ?',
    [collectionId],
  );
  if (collection === null) return 'note';
  return getNoteKindForCollection({
    model: collectionModelSchema.catch('notes').parse(collection.model),
    systemKey: systemCollectionKeySchema.nullable().catch(null).parse(collection.system_key),
  });
}

/**
 * Saves a note to the local database (it syncs later). Validated with the same schema the
 * API uses, so the server never rejects what the device accepted. Created inside a
 * collection, the note joins it and takes the kind its model implies (rule 4). Returns the
 * new ID.
 */
/** The default priorities of these collections, for a new note's priority (priority rule 4). */
async function loadCreationPriority(
  executor: Pick<LockContext, 'getAll'>,
  collectionIds: readonly string[],
): Promise<Priority> {
  if (collectionIds.length === 0) return 'normal';
  const rows = await executor.getAll<{ default_priority: string | null }>(
    `SELECT default_priority FROM collections WHERE id IN (${collectionIds.map(() => '?').join(', ')})`,
    [...collectionIds],
  );
  return calculateCreationPriority(
    rows.map((row) => prioritySchema.nullable().catch(null).parse(row.default_priority)),
  );
}

/** A new note, with its collection's default priority unless `input.priority` says otherwise. */
export async function createNote(
  db: CommonPowerSyncDatabase,
  input: NoteInput & { priority?: Priority },
  now: Date,
  collectionId?: string,
): Promise<string> {
  const at = now.toISOString();
  const title = input.title.trim();
  const id = generateId();
  await db.writeTransaction(async (tx) => {
    const row = noteRowSchema.parse({
      kind: collectionId ? await loadKindFor(tx, collectionId) : 'note',
      priority:
        input.priority ?? (await loadCreationPriority(tx, collectionId ? [collectionId] : [])),
      title: title === '' ? null : title,
      content: input.content,
      created_at: at,
      updated_at: at,
      last_touched_at: at,
    });
    await insertNote(tx, id, row);
    if (collectionId) await attachPair(tx, 'note_collections', [id, collectionId], now);
  });
  return id;
}

async function insertNote(tx: LockContext, id: string, row: NoteRow) {
  await tx.execute(
    `INSERT INTO notes (id, kind, title, content, fields, priority, sort_order, locked,
       last_touched_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    [
      id,
      row.kind,
      row.title,
      row.content,
      JSON.stringify(row.fields),
      row.priority,
      row.sort_order,
      row.last_touched_at,
      row.created_at,
      row.updated_at,
    ],
  );
}

/** Soft delete: the note goes to Trash for 30 days (notes and collections rule 24). */
/**
 * A new note in several collections at once: the first decides its kind (rule 3). A priority
 * picked at capture wins over the collection defaults (priority rule 13).
 */
export async function createNoteInCollections(
  db: CommonPowerSyncDatabase,
  input: NoteInput & { priority?: Priority | undefined },
  now: Date,
  collectionIds: readonly string[],
): Promise<string> {
  const [first, ...others] = collectionIds;
  const priority = input.priority ?? (await loadCreationPriority(db, collectionIds));
  const id = await createNote(db, { ...input, priority }, now, first);
  for (const other of others) await addNoteToCollection(db, id, other, now);
  return id;
}

export async function moveNoteToTrash(db: CommonPowerSyncDatabase, id: string, now: Date) {
  const at = now.toISOString();
  await db.execute('UPDATE notes SET deleted_at = ?, updated_at = ? WHERE id = ?', [at, at, id]);
}

export async function restoreNote(db: CommonPowerSyncDatabase, id: string, now: Date) {
  await db.execute('UPDATE notes SET deleted_at = NULL, updated_at = ? WHERE id = ?', [
    now.toISOString(),
    id,
  ]);
}

export async function loadDraft(db: CommonPowerSyncDatabase): Promise<Draft | undefined> {
  const row = await db.getOptional<Draft>('SELECT title, content FROM drafts WHERE id = ?', [
    CAPTURE_DRAFT_ID,
  ]);
  return row ?? undefined;
}

/** Writes the draft; an empty one is removed instead, so nothing stale greets the next capture. */
export async function saveDraft(db: CommonPowerSyncDatabase, draft: Draft, now: Date) {
  if (draft.title.trim() === '' && draft.content.trim() === '') {
    await clearDraft(db);
    return;
  }
  await db.execute(
    `INSERT OR REPLACE INTO drafts (id, title, content, updated_at) VALUES (?, ?, ?, ?)`,
    [CAPTURE_DRAFT_ID, draft.title, draft.content, now.toISOString()],
  );
}

export async function clearDraft(db: CommonPowerSyncDatabase) {
  await db.execute('DELETE FROM drafts WHERE id = ?', [CAPTURE_DRAFT_ID]);
}

/** Saves an edit to the title and content (the note shows the change everywhere, rule 3). */
export async function updateNote(
  db: CommonPowerSyncDatabase,
  id: string,
  input: NoteInput,
  now: Date,
): Promise<void> {
  const title = input.title.trim();
  const row = noteRowSchema
    .pick({ title: true, content: true })
    .parse({ title: title === '' ? null : title, content: input.content });
  await db.writeTransaction(async (tx) => {
    await tx.execute('UPDATE notes SET title = ?, content = ? WHERE id = ?', [
      row.title,
      row.content,
      id,
    ]);
    await touchNote(tx, id, now);
  });
}

export async function addNoteToCollection(
  db: CommonPowerSyncDatabase,
  noteId: string,
  collectionId: string,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    await attachPair(tx, 'note_collections', [noteId, collectionId], now);
    await touchNote(tx, noteId, now);
  });
}

/** "Move to Random stuff" (rule 49): the note leaves every space and page; the Inbox is implicit (rule 2). */
export async function moveNoteToInbox(
  db: CommonPowerSyncDatabase,
  noteId: string,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    await tx.execute(
      `UPDATE note_collections SET deleted_at = ?, updated_at = ?
       WHERE note_id = ? AND deleted_at IS NULL`,
      [at, at, noteId],
    );
    await touchNote(tx, noteId, now);
  });
}

/**
 * "Move to" (rule 49): the note leaves every space and page it was in and goes into one.
 * The old memberships are soft deleted, so they sync as tombstones like any removal.
 */
export async function moveNoteToCollection(
  db: CommonPowerSyncDatabase,
  noteId: string,
  collectionId: string,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    await tx.execute(
      `UPDATE note_collections SET deleted_at = ?, updated_at = ?
       WHERE note_id = ? AND deleted_at IS NULL AND collection_id <> ?`,
      [at, at, noteId, collectionId],
    );
    await attachPair(tx, 'note_collections', [noteId, collectionId], now);
    await touchNote(tx, noteId, now);
  });
}

export async function removeNoteFromCollection(
  db: CommonPowerSyncDatabase,
  noteId: string,
  collectionId: string,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    await detachPair(tx, 'note_collections', [noteId, collectionId], now);
    await touchNote(tx, noteId, now);
  });
}

/** Links two notes (rule 17). The link touches the note it starts from. */
export async function linkNotes(
  db: CommonPowerSyncDatabase,
  fromNoteId: string,
  toNoteId: string,
  now: Date,
): Promise<void> {
  if (fromNoteId === toNoteId) throw new AppError('NOTE_LINK_TO_SELF');
  await db.writeTransaction(async (tx) => {
    await attachPair(tx, 'note_links', [fromNoteId, toNoteId], now);
    await touchNote(tx, fromNoteId, now);
  });
}

export async function unlinkNotes(
  db: CommonPowerSyncDatabase,
  fromNoteId: string,
  toNoteId: string,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    await detachPair(tx, 'note_links', [fromNoteId, toNoteId], now);
    await touchNote(tx, fromNoteId, now);
  });
}

/**
 * Merges kind specific fields (a checkbox, a status) into the note. Keys this version of the
 * app does not know are kept. Changing fields touches the note (rule 6).
 */
export async function updateNoteFields(
  db: CommonPowerSyncDatabase,
  id: string,
  change: Record<string, unknown>,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    const current = await tx.getOptional<{ fields: string | null }>(
      'SELECT fields FROM notes WHERE id = ?',
      [id],
    );
    const fields = { ...parseFields(current?.fields ?? null), ...change };
    await tx.execute('UPDATE notes SET fields = ? WHERE id = ?', [JSON.stringify(fields), id]);
    await touchNote(tx, id, now);
  });
}

/** Applies the shortcuts that named something known (rule 20), right after the note is created. */
export async function applyCapturePlan(
  db: CommonPowerSyncDatabase,
  noteId: string,
  plan: Pick<CapturePlan, 'collectionIds' | 'linkedNoteIds'>,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    for (const collectionId of plan.collectionIds) {
      await attachPair(tx, 'note_collections', [noteId, collectionId], now);
    }
    for (const toNoteId of plan.linkedNoteIds.filter((id) => id !== noteId)) {
      await attachPair(tx, 'note_links', [noteId, toNoteId], now);
    }
  });
}

/** Does what one tapped suggestion offers (rule 21): link, or create and then link. */
export async function acceptCaptureSuggestion(
  db: CommonPowerSyncDatabase,
  noteId: string,
  suggestion: CaptureSuggestion,
  now: Date,
): Promise<void> {
  if (suggestion.kind === 'create-note') {
    const linkedId = await createNote(db, { title: suggestion.title, content: '' }, now);
    await linkNotes(db, noteId, linkedId, now);
    return;
  }
  await db.writeTransaction(async (tx) => {
    const collectionId =
      suggestion.kind === 'link-person'
        ? suggestion.personId
        : await insertCollection(
            tx,
            {
              name: suggestion.name,
              parentId: null,
              model: suggestion.kind === 'create-person' ? 'person' : 'notes',
            },
            now,
          );
    await attachPair(tx, 'note_collections', [noteId, collectionId], now);
    await touchNote(tx, noteId, now);
  });
}

/**
 * Archives notes (auto-archive rule 3). Archiving is not a change to the note, so it does not
 * touch it; the note leaves the Inbox and stays everywhere else (rule 4).
 */
export async function archiveNotes(
  db: CommonPowerSyncDatabase,
  ids: readonly string[],
  now: Date,
): Promise<void> {
  if (ids.length === 0) return;
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    for (const id of ids) {
      await tx.execute(
        'UPDATE notes SET archived_at = ?, updated_at = ? WHERE id = ? AND archived_at IS NULL',
        [at, at, id],
      );
    }
  });
}

/** Sets a note's stored priority (priority rules 1 and 2). */
/** The heart on or off (notes and collections rule 47). */
export async function setNoteFavorite(
  db: CommonPowerSyncDatabase,
  id: string,
  favorite: boolean,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    await tx.execute('UPDATE notes SET favorite = ? WHERE id = ?', [favorite ? 1 : 0, id]);
    await touchNote(tx, id, now);
  });
}

/** Rate, or clear the rating with null (notes and collections rule 45). */
export async function setNoteRating(
  db: CommonPowerSyncDatabase,
  id: string,
  rating: number | null,
  now: Date,
): Promise<void> {
  const value = ratingSchema.nullable().parse(rating);
  await db.writeTransaction(async (tx) => {
    await tx.execute('UPDATE notes SET rating = ? WHERE id = ?', [value, id]);
    await touchNote(tx, id, now);
  });
}

export async function setNotePriority(
  db: CommonPowerSyncDatabase,
  id: string,
  priority: Priority,
  now: Date,
): Promise<void> {
  const value = prioritySchema.parse(priority);
  await db.writeTransaction(async (tx) => {
    await tx.execute('UPDATE notes SET priority = ? WHERE id = ?', [value, id]);
    await touchNote(tx, id, now);
  });
}
