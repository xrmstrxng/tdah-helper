import { Injectable } from '@nestjs/common';
import {
  AppError,
  collectionTagRowSchema,
  tagRowSchema,
  type SyncOperation,
} from '@echodump/contracts';
import { normalizeForMatching } from '@echodump/core';
import { applyRowOperation } from '../../shared/sync/apply-row-operation.js';
import { assertSamePairRow } from '../../shared/sync/assert-same-pair-row.js';
import { CollectionsService } from '../collections/collections.service.js';
import { TagsRepository } from './tags.repository.js';

@Injectable()
export class TagsService {
  constructor(
    private readonly repository: TagsRepository,
    private readonly collections: CollectionsService,
  ) {}

  /** Tag names are unique per user among live tags, ignoring case and accents (rule 15). */
  applyTagChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: tagRowSchema,
      repository: this.repository.tags,
      notFoundCode: 'SYNC_INVALID_OPERATION',
      check: async ({ name, deleted_at: deletedAt }, id) => {
        if (name === undefined || deletedAt) return;
        const key = normalizeForMatching(name);
        const live = await this.repository.findLiveTagNames(userId);
        if (live.some((tag) => tag.id !== id && normalizeForMatching(tag.name) === key)) {
          throw new AppError('TAG_NAME_TAKEN');
        }
      },
    });
  }

  /** Tags a collection or person: both must be the caller's (rule 16). */
  applyCollectionTagChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: collectionTagRowSchema,
      repository: this.repository.collectionTags,
      notFoundCode: 'SYNC_INVALID_OPERATION',
      check: async ({ collection_id: collectionId, tag_id: tagId }, id) => {
        if (collectionId) await this.collections.assertOwnsCollection(userId, collectionId);
        if (tagId && (await this.repository.tags.findOwnerId(tagId)) !== userId) {
          throw new AppError('SYNC_INVALID_OPERATION');
        }
        if (collectionId && tagId) {
          assertSamePairRow(id, await this.repository.findCollectionTagId(collectionId, tagId));
        }
      },
    });
  }

  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return this.repository.purgeTrashedBefore(cutoff);
  }
}
