import { AppError, type ErrorCode, type SyncOperation } from '@echodump/contracts';
import type { z } from 'zod';
import { assertOwnedBy } from '../db/ownership.js';
import { parseFullRow, parsePatch, toColumnValues } from './parse-row-change.js';

/** Data access a module provides for one synced table. Every write is scoped to `userId`. */
export interface SyncedRowRepository {
  findOwnerId: (id: string) => Promise<string | undefined>;
  upsert: (userId: string, id: string, values: Record<string, unknown>) => Promise<void>;
  update: (userId: string, id: string, values: Record<string, unknown>) => Promise<void>;
  softDelete: (userId: string, id: string, now: Date) => Promise<void>;
}

export interface ApplyRowOperationOptions<Schema extends z.ZodObject> {
  userId: string;
  now: Date;
  schema: Schema;
  repository: SyncedRowRepository;
  /** Returned when a PATCH targets a row that does not exist (for example purged). */
  notFoundCode: ErrorCode;
  /**
   * Extra checks on the validated columns of a PUT or PATCH, such as owning the rows they
   * reference. `id` is the row being written.
   */
  check?: (values: Partial<z.output<Schema>>, id: string) => Promise<void>;
  /** Runs before a row moves to Trash: a DELETE, or a PATCH that sets `deleted_at`. */
  checkDelete?: (id: string) => Promise<void>;
}

function isMovingToTrash(values: Record<string, unknown>): boolean {
  return 'deleted_at' in values && values.deleted_at !== null;
}

/**
 * Applies one device change (docs/architecture/sync.md). Throws AppError FORBIDDEN for
 * someone else's row; ZodError and AppError mean the change is rejected, not retried.
 */
export async function applyRowOperation<Schema extends z.ZodObject>(
  operation: SyncOperation,
  options: ApplyRowOperationOptions<Schema>,
): Promise<void> {
  const { userId, now, schema, repository, notFoundCode, check, checkDelete } = options;
  const { id } = operation;
  const ownerId = await repository.findOwnerId(id);
  assertOwnedBy(ownerId === undefined ? undefined : { userId: ownerId }, userId);

  if (operation.op === 'DELETE') {
    // Deleting a row that never reached the server is a no-op.
    if (!ownerId) return;
    await checkDelete?.(id);
    await repository.softDelete(userId, id, now);
    return;
  }
  if (operation.op === 'PUT') {
    const row = parseFullRow(schema, operation.data);
    if (isMovingToTrash(row)) await checkDelete?.(id);
    await check?.(row, id);
    await repository.upsert(userId, id, toColumnValues(row));
    return;
  }
  if (!ownerId) throw new AppError(notFoundCode);
  const patch = parsePatch(schema, operation.data);
  if (isMovingToTrash(patch)) await checkDelete?.(id);
  await check?.(patch, id);
  await repository.update(userId, id, toColumnValues(patch));
}
