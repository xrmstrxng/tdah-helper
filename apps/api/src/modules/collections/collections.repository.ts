import { Injectable } from '@nestjs/common';
import type { PlannedSystemCollection } from '@echodump/core';
import { eq } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { collections } from '../../shared/db/schema/index.js';

export type CollectionRecord = typeof collections.$inferSelect;

@Injectable()
export class CollectionsRepository {
  constructor(private readonly database: Database) {}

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

  async findById(id: string): Promise<CollectionRecord | undefined> {
    const [collection] = await this.database.db
      .select()
      .from(collections)
      .where(eq(collections.id, id));
    return collection;
  }
}
