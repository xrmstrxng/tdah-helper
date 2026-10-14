import { Injectable } from '@nestjs/common';
import {
  AppError,
  noteCollectionRowSchema,
  noteRowSchema,
  type SyncOperation,
} from '@echodump/contracts';
import { applyRowOperation } from '../../shared/sync/apply-row-operation.js';
import { CollectionsService } from '../collections/collections.service.js';
import { NotesRepository } from './notes.repository.js';

@Injectable()
export class NotesService {
  constructor(
    private readonly repository: NotesRepository,
    private readonly collections: CollectionsService,
  ) {}

  applyNoteChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: noteRowSchema,
      repository: this.repository.notes,
      notFoundCode: 'NOTE_NOT_FOUND',
    });
  }

  /** A membership may only link the caller's own note to the caller's own collection. */
  applyMembershipChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: noteCollectionRowSchema,
      repository: this.repository.memberships,
      notFoundCode: 'NOTE_NOT_FOUND',
      check: async ({ note_id: noteId, collection_id: collectionId }) => {
        if (noteId) await this.assertOwnsNote(userId, noteId);
        if (collectionId) await this.collections.assertOwnsCollection(userId, collectionId);
      },
    });
  }

  /** Removes notes and memberships that stayed in Trash past the cutoff. */
  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return this.repository.purgeTrashedBefore(cutoff);
  }

  private async assertOwnsNote(userId: string, noteId: string): Promise<void> {
    const ownerId = await this.repository.notes.findOwnerId(noteId);
    // Someone else's note looks exactly like a missing one.
    if (ownerId !== userId) throw new AppError('NOTE_NOT_FOUND');
  }
}
