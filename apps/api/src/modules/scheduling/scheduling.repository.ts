import { Injectable } from '@nestjs/common';
import type { EventSchedule } from '@echodump/core';
import { and, eq } from 'drizzle-orm';
import { Database } from '../../shared/db/database.js';
import { eventOccurrences, events, reminders } from '../../shared/db/schema/index.js';
import type { SyncedRowRepository } from '../../shared/sync/apply-row-operation.js';
import {
  createSyncedTableRepository,
  purgeDeletedBefore,
} from '../../shared/sync/synced-table-repository.js';

/** The scheduling module owns `events`, `event_occurrences` and `reminders`. */
@Injectable()
export class SchedulingRepository {
  readonly events: SyncedRowRepository;
  readonly occurrences: SyncedRowRepository;
  readonly reminders: SyncedRowRepository;

  constructor(private readonly database: Database) {
    this.events = createSyncedTableRepository(database.db, events);
    this.occurrences = createSyncedTableRepository(database.db, eventOccurrences);
    this.reminders = createSyncedTableRepository(database.db, reminders);
  }

  /** The row already tracking this day of the event, live or in Trash. */
  async findOccurrenceId(eventId: string, occursOn: string): Promise<string | undefined> {
    const [row] = await this.database.db
      .select({ id: eventOccurrences.id })
      .from(eventOccurrences)
      .where(and(eq(eventOccurrences.eventId, eventId), eq(eventOccurrences.occursOn, occursOn)));
    return row?.id;
  }

  /** What the occurrence rules need from an event (scheduling rules 7 to 11). */
  async findSchedule(eventId: string): Promise<EventSchedule | undefined> {
    const [row] = await this.database.db
      .select({ startsAt: events.startsAt, allDay: events.allDay, rrule: events.rrule })
      .from(events)
      .where(eq(events.id, eventId));
    return row && { ...row, startsAt: row.startsAt.toISOString() };
  }

  /** Occurrences and reminders first; purging an event also removes them (cascade). */
  async purgeTrashedBefore(cutoff: Date): Promise<number> {
    const { db } = this.database;
    const occurrences = await purgeDeletedBefore(db, eventOccurrences, cutoff);
    const reminderRows = await purgeDeletedBefore(db, reminders, cutoff);
    return occurrences + reminderRows + (await purgeDeletedBefore(db, events, cutoff));
  }
}
