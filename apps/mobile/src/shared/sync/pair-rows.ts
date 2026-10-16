import type { LockContext } from '@powersync/common';
import { generateId } from '../ids/generate-id';

/** Join tables hold one row per pair; the server rejects a second row for the same pair. */
const pairColumns = {
  note_collections: ['note_id', 'collection_id'],
  note_links: ['from_note_id', 'to_note_id'],
  collection_tags: ['collection_id', 'tag_id'],
  event_occurrences: ['event_id', 'occurs_on'],
} as const;

export type PairTable = keyof typeof pairColumns;

/**
 * Joins the pair. A row that already exists (even in Trash or removed earlier) is brought
 * back instead of inserting another, so two devices converge on the same row.
 */
export async function attachPair(
  tx: LockContext,
  table: PairTable,
  [first, second]: readonly [string, string],
  now: Date,
): Promise<void> {
  const [firstColumn, secondColumn] = pairColumns[table];
  const at = now.toISOString();
  const existing = await tx.getOptional<{ id: string; deleted_at: string | null }>(
    `SELECT id, deleted_at FROM ${table} WHERE ${firstColumn} = ? AND ${secondColumn} = ?`,
    [first, second],
  );
  if (existing === null) {
    await tx.execute(
      `INSERT INTO ${table} (id, ${firstColumn}, ${secondColumn}, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [generateId(), first, second, at, at],
    );
    return;
  }
  if (existing.deleted_at === null) return;
  await tx.execute(`UPDATE ${table} SET deleted_at = NULL, updated_at = ? WHERE id = ?`, [
    at,
    existing.id,
  ]);
}

/** Soft deletes the pair's row, keeping it for reuse and as the sync tombstone. */
export async function detachPair(
  tx: LockContext,
  table: PairTable,
  [first, second]: readonly [string, string],
  now: Date,
): Promise<void> {
  const [firstColumn, secondColumn] = pairColumns[table];
  const at = now.toISOString();
  await tx.execute(
    `UPDATE ${table} SET deleted_at = ?, updated_at = ?
     WHERE ${firstColumn} = ? AND ${secondColumn} = ? AND deleted_at IS NULL`,
    [at, at, first, second],
  );
}
