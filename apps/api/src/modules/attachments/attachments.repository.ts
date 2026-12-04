import { Injectable } from '@nestjs/common';
import { and, eq, inArray, isNotNull, isNull, lt, or } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { ownedBy } from '../../shared/db/ownership.js';
import { attachments, notes } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import { createSyncedTableRepository } from '../../shared/sync/synced-table-repository.js';

export interface PurgeableAttachment {
  id: string;
  storageKey: string | null;
}

/** The attachments module owns `attachments`. */
@Injectable()
export class AttachmentsRepository {
  readonly rows: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.rows = createSyncedTableRepository(database.db, attachments);
  }

  /** The storage key of one of the user's live attachments; null when it has no file yet. */
  async findStorageKey(userId: string, id: string): Promise<string | null | undefined> {
    const [row] = await this.database.db
      .select({ storageKey: attachments.storageKey })
      .from(attachments)
      .where(
        and(ownedBy(attachments, userId), eq(attachments.id, id), isNull(attachments.deletedAt)),
      );
    return row?.storageKey;
  }

  /**
   * Attachments leaving for good: trashed before `cutoff`, or on a note trashed before it
   * (the note's purge would cascade to the row and leave the file behind). Every user: this
   * is the Trash purge job.
   */
  findPurgeable(cutoff: Date): Promise<PurgeableAttachment[]> {
    const trashedNotes = this.database.db
      .select({ id: notes.id })
      .from(notes)
      .where(lt(notes.deletedAt, cutoff));
    return this.database.db
      .select({ id: attachments.id, storageKey: attachments.storageKey })
      .from(attachments)
      .where(or(lt(attachments.deletedAt, cutoff), inArray(attachments.noteId, trashedNotes)));
  }

  /** The keys of every file the user has, trashed ones included. */
  async findStorageKeysOf(userId: string): Promise<string[]> {
    const rows = await this.database.db
      .select({ storageKey: attachments.storageKey })
      .from(attachments)
      .where(and(ownedBy(attachments, userId), isNotNull(attachments.storageKey)));
    return rows.flatMap(({ storageKey }) => (storageKey ? [storageKey] : []));
  }

  async deleteRows(ids: readonly string[]): Promise<number> {
    if (ids.length === 0) return 0;
    const removed = await this.database.db
      .delete(attachments)
      .where(inArray(attachments.id, [...ids]))
      .returning({ id: attachments.id });
    return removed.length;
  }
}
