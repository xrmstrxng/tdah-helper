import { collectionRowSchema, type CollectionModel } from '@echodump/contracts';
import type { LockContext } from '@powersync/common';
import { generateId } from '../ids/generate-id';

export interface CollectionDraft {
  name: string;
  parentId: string | null;
  model: CollectionModel;
}

/**
 * Inserts a collection (people are collections too) after its siblings, validated with the
 * schema the API uses. Placement rules are the caller's job. Returns the new ID.
 */
export async function insertCollection(
  tx: LockContext,
  draft: CollectionDraft,
  now: Date,
): Promise<string> {
  const at = now.toISOString();
  const row = collectionRowSchema.parse({
    name: draft.name,
    parent_id: draft.parentId,
    model: draft.model,
    created_at: at,
    updated_at: at,
  });
  const id = generateId();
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
  return id;
}
