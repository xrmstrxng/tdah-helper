import { AppError, noteRowSchema } from '@echodump/contracts';
import type { CommonPowerSyncDatabase, LockContext } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';
import { attachPair, detachPair } from '../../shared/sync/pair-rows';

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

/**
 * Saves a note to the local database (it syncs later). Validated with the same schema the
 * API uses, so the server never rejects what the device accepted. Returns the new ID.
 */
export async function createNote(
  db: CommonPowerSyncDatabase,
  input: NoteInput,
  now: Date,
): Promise<string> {
  const at = now.toISOString();
  const title = input.title.trim();
  const row = noteRowSchema.parse({
    title: title === '' ? null : title,
    content: input.content,
    created_at: at,
    updated_at: at,
    last_touched_at: at,
  });
  const id = generateId();
  await db.execute(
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
      at,
      at,
      at,
    ],
  );
  return id;
}

/** Soft delete: the note goes to Trash for 30 days (notes and collections rule 24). */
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

export async function saveDraft(db: CommonPowerSyncDatabase, draft: Draft, now: Date) {
  await db.execute(
    `INSERT OR REPLACE INTO drafts (id, title, content, updated_at) VALUES (?, ?, ?, ?)`,
    [CAPTURE_DRAFT_ID, draft.title, draft.content, now.toISOString()],
  );
}

export async function clearDraft(db: CommonPowerSyncDatabase) {
  await db.execute('DELETE FROM drafts WHERE id = ?', [CAPTURE_DRAFT_ID]);
}

/** Auto-archive rules 1, 2 and 5: a change touches the note and brings it out of the archive. */
async function touchNote(tx: LockContext, id: string, at: string) {
  await tx.execute(
    'UPDATE notes SET last_touched_at = ?, updated_at = ?, archived_at = NULL WHERE id = ?',
    [at, at, id],
  );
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
    await touchNote(tx, id, now.toISOString());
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
    await touchNote(tx, noteId, now.toISOString());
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
    await touchNote(tx, noteId, now.toISOString());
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
    await touchNote(tx, fromNoteId, now.toISOString());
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
    await touchNote(tx, fromNoteId, now.toISOString());
  });
}
