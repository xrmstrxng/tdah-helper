import { Injectable } from '@nestjs/common';
import { AppError, collectionRowSchema, type SyncOperation } from '@echodump/contracts';
import { planSystemCollections } from '@echodump/core';
import { v7 as uuidv7 } from 'uuid';
import { applyRowOperation } from '../../shared/sync/apply-row-operation.js';
import { CollectionsRepository } from './collections.repository.js';

@Injectable()
export class CollectionsService {
  constructor(private readonly repository: CollectionsRepository) {}

  /** Gives a new user Inbox, Ideas, Shopping (Grocery, Online) and Art. Safe to repeat. */
  async createSystemCollections(userId: string, now: Date = new Date()): Promise<void> {
    await this.repository.insertSystemCollections(userId, planSystemCollections(uuidv7), now);
  }

  /** `system_key` is not in the row schema, so a device can never set or change it. */
  applyCollectionChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: collectionRowSchema,
      repository: this.repository.rows,
      notFoundCode: 'COLLECTION_NOT_FOUND',
    });
  }

  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return this.repository.purgeTrashedBefore(cutoff);
  }

  async assertOwnsCollection(userId: string, collectionId: string): Promise<void> {
    const ownerId = await this.repository.rows.findOwnerId(collectionId);
    // Someone else's collection looks exactly like a missing one.
    if (ownerId !== userId) throw new AppError('COLLECTION_NOT_FOUND');
  }
}
