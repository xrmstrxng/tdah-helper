import { AppError, collectionRowSchema, type CollectionModel } from '@echodump/contracts';
import { assertCanPlaceCollection, getSubtreeIds, type CollectionNode } from '@echodump/core';
import type { CommonPowerSyncDatabase, LockContext } from '@powersync/common';
import { generateId } from '../../shared/ids/generate-id';

export interface NewCollection {
  name: string;
  parentId: string | null;
  model: CollectionModel;
}

interface TreeRow {
  id: string;
  parent_id: string | null;
  system_key: string | null;
  deleted_at: string | null;
}

async function loadTree(tx: LockContext): Promise<TreeRow[]> {
  return tx.getAll<TreeRow>('SELECT id, parent_id, system_key, deleted_at FROM collections');
}

function toLiveNodes(rows: readonly TreeRow[]): CollectionNode[] {
  return rows
    .filter((row) => row.deleted_at === null)
    .map((row) => ({ id: row.id, parentId: row.parent_id }));
}

/**
 * Creates a collection, checking depth on the device first (rule 9) so the server never has
 * to reject it. New collections go after their siblings. Returns the new ID.
 */
export async function createCollection(
  db: CommonPowerSyncDatabase,
  input: NewCollection,
  now: Date,
): Promise<string> {
  const at = now.toISOString();
  const row = collectionRowSchema.parse({
    name: input.name,
    parent_id: input.parentId,
    model: input.model,
    created_at: at,
    updated_at: at,
  });
  const id = generateId();
  await db.writeTransaction(async (tx) => {
    assertCanPlaceCollection(id, row.parent_id, toLiveNodes(await loadTree(tx)));
    const last = await tx.getOptional<{ sort_order: number | null }>(
      'SELECT MAX(sort_order) AS sort_order FROM collections WHERE parent_id IS ?',
      [row.parent_id],
    );
    await tx.execute(
      `INSERT INTO collections (id, parent_id, model, name, fields, sort_order, pinned, comfort,
         resurfacing, offline_attachments, locked, created_at, updated_at)
       VALUES (?, ?, ?, ?, '{}', ?, 0, 0, 0, 0, 0, ?, ?)`,
      [id, row.parent_id, row.model, row.name, (last?.sort_order ?? 0) + 1, at, at],
    );
  });
  return id;
}

/** System collections can be renamed too; the stored name then replaces the translation. */
export async function renameCollection(
  db: CommonPowerSyncDatabase,
  id: string,
  name: string,
  now: Date,
): Promise<void> {
  const row = collectionRowSchema.pick({ name: true }).parse({ name });
  await db.execute('UPDATE collections SET name = ?, updated_at = ? WHERE id = ?', [
    row.name,
    now.toISOString(),
    id,
  ]);
}

/** Pinned collections show at the top of Browse (rule 11). */
export async function setCollectionPinned(
  db: CommonPowerSyncDatabase,
  id: string,
  pinned: boolean,
  now: Date,
): Promise<void> {
  await db.execute('UPDATE collections SET pinned = ?, updated_at = ? WHERE id = ?', [
    pinned ? 1 : 0,
    now.toISOString(),
    id,
  ]);
}

/** Moves a collection with its subtree. Throws COLLECTION_CYCLE or COLLECTION_DEPTH_EXCEEDED. */
export async function moveCollection(
  db: CommonPowerSyncDatabase,
  id: string,
  parentId: string | null,
  now: Date,
): Promise<void> {
  await db.writeTransaction(async (tx) => {
    assertCanPlaceCollection(id, parentId, toLiveNodes(await loadTree(tx)));
    await tx.execute('UPDATE collections SET parent_id = ?, updated_at = ? WHERE id = ?', [
      parentId,
      now.toISOString(),
      id,
    ]);
  });
}

/**
 * Moves the collection and its sub-collections to Trash together (same `deleted_at`, so they
 * are restored together). Their notes stay and return to the Inbox if they belong nowhere
 * else (rule 26). A subtree holding a system collection is refused (rule 15).
 */
export async function moveCollectionToTrash(
  db: CommonPowerSyncDatabase,
  id: string,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    const rows = await loadTree(tx);
    const subtree = getSubtreeIds(id, toLiveNodes(rows));
    const systemKeyById = new Map(rows.map((row) => [row.id, row.system_key]));
    if (subtree.some((member) => systemKeyById.get(member))) {
      throw new AppError('SYSTEM_COLLECTION_PROTECTED');
    }
    for (const member of subtree) {
      await tx.execute('UPDATE collections SET deleted_at = ?, updated_at = ? WHERE id = ?', [
        at,
        at,
        member,
      ]);
    }
  });
}

/**
 * Restores what one deletion moved to Trash. If the parent is gone meanwhile, the collection
 * comes back at the top level (a restored subtree is at most 3 levels, so it always fits).
 */
export async function restoreCollection(
  db: CommonPowerSyncDatabase,
  id: string,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    const rows = await loadTree(tx);
    const byId = new Map(rows.map((row) => [row.id, row]));
    const deletedAt = byId.get(id)?.deleted_at;
    if (!deletedAt) return;
    const deletedTogether = rows
      .filter((row) => row.deleted_at === deletedAt)
      .map((row) => ({ id: row.id, parentId: row.parent_id }));
    for (const member of getSubtreeIds(id, deletedTogether)) {
      await tx.execute('UPDATE collections SET deleted_at = NULL, updated_at = ? WHERE id = ?', [
        at,
        member,
      ]);
    }
    const parentId = byId.get(id)?.parent_id ?? null;
    const isParentLive = parentId !== null && byId.get(parentId)?.deleted_at === null;
    if (parentId !== null && !isParentLive) {
      await tx.execute('UPDATE collections SET parent_id = NULL WHERE id = ?', [id]);
    }
  });
}
