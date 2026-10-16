import { Injectable } from '@nestjs/common';
import {
  AppError,
  eventOccurrenceRowSchema,
  eventRowSchema,
  reminderRowSchema,
  type SyncOperation,
} from '@echodump/contracts';
import { applyRowOperation } from '../../shared/sync/apply-row-operation.js';
import { assertSamePairRow } from '../../shared/sync/assert-same-pair-row.js';
import { assertOccursOn, parseRecurrenceRule } from '@echodump/core';
import { AuthService } from '../auth/auth.service.js';
import { CollectionsService } from '../collections/collections.service.js';
import { NotesService } from '../notes/notes.service.js';
import { SchedulingRepository } from './scheduling.repository.js';

@Injectable()
export class SchedulingService {
  constructor(
    private readonly repository: SchedulingRepository,
    private readonly notes: NotesService,
    private readonly collections: CollectionsService,
    private readonly auth: AuthService,
  ) {}

  /** An event hangs off the caller's own note or person. */
  applyEventChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: eventRowSchema,
      repository: this.repository.events,
      notFoundCode: 'SYNC_INVALID_OPERATION',
      check: async ({ note_id: noteId, collection_id: collectionId, rrule }) => {
        // Rule 5: only the repetitions the app offers are stored.
        if (rrule) parseRecurrenceRule(rrule);
        if (noteId) await this.notes.assertOwnsNote(userId, noteId);
        if (collectionId) await this.collections.assertOwnsCollection(userId, collectionId);
      },
    });
  }

  /** One row per event and day (scheduling rule 10). */
  applyOccurrenceChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: eventOccurrenceRowSchema,
      repository: this.repository.occurrences,
      notFoundCode: 'SYNC_INVALID_OPERATION',
      check: async ({ event_id: eventId, occurs_on: occursOn }, id) => {
        if (eventId) await this.assertOwnsEvent(userId, eventId);
        if (eventId && occursOn) {
          assertSamePairRow(id, await this.repository.findOccurrenceId(eventId, occursOn));
          await this.assertOccursOn(userId, eventId, occursOn);
        }
      },
    });
  }

  applyReminderChange(userId: string, operation: SyncOperation, now: Date): Promise<void> {
    return applyRowOperation(operation, {
      userId,
      now,
      schema: reminderRowSchema,
      repository: this.repository.reminders,
      notFoundCode: 'SYNC_INVALID_OPERATION',
      check: async ({ event_id: eventId }) => {
        if (eventId) await this.assertOwnsEvent(userId, eventId);
      },
    });
  }

  purgeTrashedBefore(cutoff: Date): Promise<number> {
    return this.repository.purgeTrashedBefore(cutoff);
  }

  /** Rule 11, in the user's timezone: the day must be one the series produces. */
  private async assertOccursOn(userId: string, eventId: string, occursOn: string): Promise<void> {
    const schedule = await this.repository.findSchedule(eventId);
    if (!schedule) throw new AppError('SYNC_INVALID_OPERATION');
    const { timezone } = await this.auth.loadMe(userId);
    assertOccursOn(schedule, occursOn, timezone);
  }

  private async assertOwnsEvent(userId: string, eventId: string): Promise<void> {
    if ((await this.repository.events.findOwnerId(eventId)) !== userId) {
      throw new AppError('SYNC_INVALID_OPERATION');
    }
  }
}
