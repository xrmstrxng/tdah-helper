import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { collections } from './collections.js';
import { notes } from './notes.js';
import { syncedColumns } from './synced-columns.js';

/** A commitment's schedule: a note with a date, or a birthday made from a person field. */
export const events = pgTable(
  'events',
  {
    ...syncedColumns(),
    noteId: uuid('note_id').references(() => notes.id, { onDelete: 'cascade' }),
    collectionId: uuid('collection_id').references(() => collections.id, { onDelete: 'cascade' }),
    source: text('source').notNull().default('note'),
    sourceField: text('source_field'),
    title: text('title'),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    allDay: boolean('all_day').notNull().default(false),
    rrule: text('rrule'),
    location: text('location'),
    travelMinutes: integer('travel_minutes'),
    nagUntilDone: boolean('nag_until_done').notNull().default(false),
    doneAt: timestamp('done_at', { withTimezone: true }),
  },
  (table) => [
    index('events_user_id_idx').on(table.userId),
    index('events_note_id_idx').on(table.noteId),
  ],
);

/** Only occurrences marked done, snoozed or skipped have a row (scheduling rule 10). */
export const eventOccurrences = pgTable(
  'event_occurrences',
  {
    ...syncedColumns(),
    eventId: uuid('event_id')
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    occursOn: date('occurs_on', { mode: 'string' }).notNull(),
    doneAt: timestamp('done_at', { withTimezone: true }),
    snoozedUntil: timestamp('snoozed_until', { withTimezone: true }),
    skipped: boolean('skipped').notNull().default(false),
  },
  (table) => [
    index('event_occurrences_user_id_idx').on(table.userId),
    uniqueIndex('event_occurrences_event_day_unique').on(table.eventId, table.occursOn),
  ],
);

export const reminders = pgTable(
  'reminders',
  {
    ...syncedColumns(),
    eventId: uuid('event_id')
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    offsetMinutes: integer('offset_minutes').notNull(),
  },
  (table) => [index('reminders_user_id_idx').on(table.userId)],
);
