import { Injectable } from '@nestjs/common';
import { Database } from '../../shared/db/database.js';
import { noteCollections, notes } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import { createSyncedTableRepository } from '../../shared/sync/synced-table-repository.js';

/** The notes module owns `notes` and `note_collections`. */
@Injectable()
export class NotesRepository {
  readonly notes: SyncedRowRepository;
  readonly memberships: SyncedRowRepository;

  constructor(database: Database) {
    this.notes = createSyncedTableRepository(database.db, notes);
    this.memberships = createSyncedTableRepository(database.db, noteCollections);
  }
}
