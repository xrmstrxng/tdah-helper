import { Injectable } from '@nestjs/common';
import { Database } from '../../shared/db/database.js';
import { noteCollections, notes } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import {
  createSyncedTableRepository,
  purgeDeletedBefore,
} from '../../shared/sync/synced-table-repository.js';

/** The notes module owns `notes` and `note_collections`. */
@Injectable()
export class NotesRepository {
  readonly notes: SyncedRowRepository;
  readonly memberships: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.notes = createSyncedTableRepository(database.db, notes);
    this.memberships = createSyncedTableRepository(database.db, noteCollections);
  }

  /** Memberships first; purging a note also removes its memberships (cascade). */
  async purgeTrashedBefore(cutoff: Date): Promise<number> {
    const memberships = await purgeDeletedBefore(this.database.db, noteCollections, cutoff);
    return memberships + (await purgeDeletedBefore(this.database.db, notes, cutoff));
  }
}
