import { Injectable } from '@nestjs/common';
import {
  AppError,
  noteCollectionRowSchema,
  noteLinkRowSchema,
  noteRowSchema,
  type SyncOperation,
} from '@echodump/contracts';
import { applyRowOperation } from '../../shared/sync/apply-row-operation.js';
import { assertSamePairRow } from '../../shared/sync/assert-same-pair-row.js';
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
      check: async ({ note_id: noteId, collection_id: collectionId }, id) => {
        if (noteId) await this.assertOwnsNote(userId, noteId);
        if (collectionId) await this.collections.assertOwnsCollection(userId, collectionId);
        if (noteId && collectionId) {
          assertSamePairRow(id, await this.repository.findMembershipId(noteId, collectionId));
        }
      },
    });
  }

  /** A link joins two of the caller's notes and never a note to itself (rule 17). */
  applyLinkChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: noteLinkRowSchema,
      repository: this.repository.links,
      notFoundCode: 'NOTE_NOT_FOUND',
      check: async ({ from_note_id: fromId, to_note_id: toId }, id) => {
        if (fromId !== undefined && fromId === toId) throw new AppError('NOTE_LINK_TO_SELF');
        if (fromId) await this.assertOwnsNote(userId, fromId);
        if (toId) await this.assertOwnsNote(userId, toId);
        if (fromId && toId) assertSamePairRow(id, await this.repository.findLinkId(fromId, toId));
      },
    });
  }

  /** Removes notes, memberships and links that stayed in Trash past the cutoff. */
  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return this.repository.purgeTrashedBefore(cutoff);
  }

  /** For modules that attach rows to notes (scheduling). */
  async assertOwnsNote(userId: string, noteId: string): Promise<void> {
    const ownerId = await this.repository.notes.findOwnerId(noteId);
    // Someone else's note looks exactly like a missing one.
    if (ownerId !== userId) throw new AppError('NOTE_NOT_FOUND');
  }
}
