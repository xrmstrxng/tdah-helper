import { and, eq, lt } from 'drizzle-orm';
import type { Db } from '../db/database.js';
import type { collections, noteCollections, notes } from '../db/schema/index.js';
import type { SyncedRowRepository } from './apply-row-operation.js';

type SyncedTable = typeof notes | typeof noteCollections | typeof collections;

/**
 * The four writes every synced table needs, scoped to the owner. Modules create one per
 * table they own; values come from `toColumnValues` after validation.
 */
export function createSyncedTableRepository(db: Db, table: SyncedTable): SyncedRowRepository {
  const isOwnedRow = (userId: string, id: string) =>
    and(eq(table.id, id), eq(table.userId, userId));

  return {
    async findOwnerId(id) {
      const [row] = await db.select({ userId: table.userId }).from(table).where(eq(table.id, id));
      return row?.userId;
    },
    async upsert(userId, id, values) {
      await db
        .insert(table)
        .values({ ...values, id, userId } as typeof table.$inferInsert)
        .onConflictDoUpdate({ target: table.id, set: values, setWhere: eq(table.userId, userId) });
    },
    async update(userId, id, values) {
      if (Object.keys(values).length === 0) return;
      await db.update(table).set(values).where(isOwnedRow(userId, id));
    },
    async softDelete(userId, id, now) {
      await db.update(table).set({ deletedAt: now, updatedAt: now }).where(isOwnedRow(userId, id));
    },
  };
}

/**
 * Permanently removes rows soft-deleted before `cutoff`, for every user: the one query that
 * does not filter by user_id, because it is system maintenance (the Trash purge job).
 * Returns how many rows were removed.
 */
export async function purgeDeletedBefore(
  db: Db,
  table: SyncedTable,
  cutoff: Date,
): Promise<number> {
  const removed = await db
    .delete(table)
    .where(lt(table.deletedAt, cutoff))
    .returning({ id: table.id });
  return removed.length;
}
