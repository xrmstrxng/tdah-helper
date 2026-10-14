import { Injectable } from '@nestjs/common';
import type { PlannedSystemCollection } from '@echodump/core';
import { Database } from '../../shared/db/database.js';
import { collections } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import {
  createSyncedTableRepository,
  purgeDeletedBefore,
} from '../../shared/sync/synced-table-repository.js';

@Injectable()
export class CollectionsRepository {
  readonly rows: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.rows = createSyncedTableRepository(database.db, collections);
  }

  /** Idempotent: a user never gets two collections with the same system key. */
  async insertSystemCollections(
    userId: string,
    planned: PlannedSystemCollection[],
    now: Date,
  ): Promise<void> {
    await this.database.db
      .insert(collections)
      .values(
        planned.map((collection) => ({
          id: collection.id,
          userId,
          systemKey: collection.systemKey,
          model: collection.model,
          parentId: collection.parentId,
          sortOrder: collection.sortOrder,
          createdAt: now,
          updatedAt: now,
        })),
      )
      .onConflictDoNothing();
  }

  /** A purged collection's memberships go too (cascade); its notes stay and fall back to the Inbox. */
  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return purgeDeletedBefore(this.database.db, collections, cutoff);
  }
}
