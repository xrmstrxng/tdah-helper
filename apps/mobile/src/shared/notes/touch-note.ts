import type { LockContext } from '@powersync/common';

/**
 * Auto-archive rules 1, 2 and 5: a change to a note (text, fields, collections, links or its
 * event) touches it and brings it out of the archive. Shared because events change notes too.
 */
export async function touchNote(tx: LockContext, noteId: string, now: Date): Promise<void> {
  const at = now.toISOString();
  await tx.execute(
    'UPDATE notes SET last_touched_at = ?, updated_at = ?, archived_at = NULL WHERE id = ?',
    [at, at, noteId],
  );
}
