import { noteRowSchema } from '@echodump/contracts';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';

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
