import { Injectable } from '@nestjs/common';
import {
  AppError,
  collectionRowSchema,
  fieldSuggestionRowSchema,
  type SyncOperation,
} from '@echodump/contracts';
import { assertCanPlaceCollection, planSystemCollections } from '@echodump/core';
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

  /**
   * `system_key` is not in the row schema, so a device can never set or change it. Nesting
   * follows the tree rules in core (rules 9 and 10); system collections never go to Trash
   * (rule 15).
   */
  applyCollectionChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: collectionRowSchema,
      repository: this.repository.rows,
      notFoundCode: 'COLLECTION_NOT_FOUND',
      check: async ({ parent_id: parentId }, id) => {
        if (parentId !== undefined) await this.assertCanPlace(userId, id, parentId);
      },
      checkDelete: async (id) => {
        if (await this.repository.findSystemKey(id)) {
          throw new AppError('SYSTEM_COLLECTION_PROTECTED');
        }
      },
    });
  }

  /** A user's own suggestions; the app defaults (no owner) are read-only and get FORBIDDEN. */
  applyFieldSuggestionChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: fieldSuggestionRowSchema,
      repository: this.repository.fieldSuggestions,
      notFoundCode: 'SYNC_INVALID_OPERATION',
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

  private async assertCanPlace(userId: string, id: string, parentId: string | null) {
    const tree = await this.repository.findLiveTree(userId);
    if (parentId !== null && !tree.some((node) => node.id === parentId)) {
      throw new AppError('COLLECTION_NOT_FOUND');
    }
    // The tree as it would be after this change.
    const proposed = [...tree.filter((node) => node.id !== id), { id, parentId }];
    assertCanPlaceCollection(id, parentId, proposed);
  }
}
