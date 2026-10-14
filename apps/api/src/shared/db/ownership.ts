import { AppError } from '@echodump/contracts';
import { eq, type SQL } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';

// Ownership is the authorization model (docs/architecture/security.md): every query on a
// user's data goes through ownedBy, and every write of a client-sent row through
// assertOwnedBy.

/** Condition that scopes a query to the caller's rows: `.where(ownedBy(notes, userId))`. */
export function ownedBy(table: { userId: AnyPgColumn }, userId: string): SQL {
  return eq(table.userId, userId);
}

/**
 * Rejects a row that already exists and belongs to someone else. A row that does not exist
 * yet (`undefined`) passes, because the caller is about to create it as its owner.
 */
export function assertOwnedBy(existing: { userId: string } | undefined, userId: string): void {
  if (existing && existing.userId !== userId) throw new AppError('FORBIDDEN');
}
