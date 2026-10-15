import { Injectable } from '@nestjs/common';
import { Database } from '../../shared/db/database.js';
import { noteCollections, noteLinks, notes } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import {
  createSyncedTableRepository,
  purgeDeletedBefore,
} from '../../shared/sync/synced-table-repository.js';

/** The notes module owns `notes`, `note_collections` and `note_links`. */
@Injectable()
export class NotesRepository {
  readonly notes: SyncedRowRepository;
  readonly memberships: SyncedRowRepository;
  readonly links: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.notes = createSyncedTableRepository(database.db, notes);
    this.memberships = createSyncedTableRepository(database.db, noteCollections);
    this.links = createSyncedTableRepository(database.db, noteLinks);
  }

  /** Memberships and links first; purging a note also removes them (cascade). */
  async purgeTrashedBefore(cutoff: Date): Promise<number> {
    const { db } = this.database;
    const memberships = await purgeDeletedBefore(db, noteCollections, cutoff);
    const links = await purgeDeletedBefore(db, noteLinks, cutoff);
    return memberships + links + (await purgeDeletedBefore(db, notes, cutoff));
  }
}
