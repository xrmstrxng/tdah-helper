import { Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { ownedBy } from '../../shared/db/ownership.js';
import { collectionTags, tags } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import {
  createSyncedTableRepository,
  purgeDeletedBefore,
} from '../../shared/sync/synced-table-repository.js';

/** The tags module owns `tags` and `collection_tags`. */
@Injectable()
export class TagsRepository {
  readonly tags: SyncedRowRepository;
  readonly collectionTags: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.tags = createSyncedTableRepository(database.db, tags);
    this.collectionTags = createSyncedTableRepository(database.db, collectionTags);
  }

  findLiveTagNames(userId: string): Promise<{ id: string; name: string }[]> {
    return this.database.db
      .select({ id: tags.id, name: tags.name })
      .from(tags)
      .where(and(ownedBy(tags, userId), isNull(tags.deletedAt)));
  }

  /** The row already tagging this collection with this tag, live or in Trash. */
  async findCollectionTagId(collectionId: string, tagId: string): Promise<string | undefined> {
    const [row] = await this.database.db
      .select({ id: collectionTags.id })
      .from(collectionTags)
      .where(and(eq(collectionTags.collectionId, collectionId), eq(collectionTags.tagId, tagId)));
    return row?.id;
  }

  async purgeTrashedBefore(cutoff: Date): Promise<number> {
    const { db } = this.database;
    const links = await purgeDeletedBefore(db, collectionTags, cutoff);
    return links + (await purgeDeletedBefore(db, tags, cutoff));
  }
}
