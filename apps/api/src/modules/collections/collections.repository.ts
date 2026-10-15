import { Injectable } from '@nestjs/common';
import type { CollectionNode, PlannedSystemCollection } from '@echodump/core';
import { and, eq, isNull } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { ownedBy } from '../../shared/db/ownership.js';
import { collections, fieldSuggestions } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import {
  createSyncedTableRepository,
  purgeDeletedBefore,
} from '../../shared/sync/synced-table-repository.js';

@Injectable()
export class CollectionsRepository {
  readonly rows: SyncedRowRepository;
  /** People and their field suggestions are part of the collections module. */
  readonly fieldSuggestions: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.rows = createSyncedTableRepository(database.db, collections);
    this.fieldSuggestions = createSyncedTableRepository(database.db, fieldSuggestions);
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

  /** The user's live collection tree, for the nesting rules in core. */
  findLiveTree(userId: string): Promise<CollectionNode[]> {
    return this.database.db
      .select({ id: collections.id, parentId: collections.parentId })
      .from(collections)
      .where(and(ownedBy(collections, userId), isNull(collections.deletedAt)));
  }

  async findSystemKey(id: string): Promise<string | null | undefined> {
    const [row] = await this.database.db
      .select({ systemKey: collections.systemKey })
      .from(collections)
      .where(eq(collections.id, id));
    return row?.systemKey;
  }

  /** A purged collection's memberships go too (cascade); its notes stay and fall back to the Inbox. */
  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return purgeDeletedBefore(this.database.db, collections, cutoff);
  }
}
