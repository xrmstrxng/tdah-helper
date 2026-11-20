import { z } from 'zod';
import {
  isoTimestampSchema,
  nullableTimestampSchema,
  sqliteBooleanSchema,
  syncedColumnsShape,
} from '../sync/columns.js';

// Scheduling tables (docs/domain/scheduling.md). Times are ISO 8601 in UTC; an occurrence is
// named by its local calendar day in the user's timezone (scheduling rule 4).

/** `later`: the app picked the day, from "Bring it back: Later" on capture (rule 25). */
export const eventSources = ['note', 'person_field', 'later'] as const;
export const eventSourceSchema = z.enum(eventSources);
export type EventSource = z.infer<typeof eventSourceSchema>;

/** The RRULE text is checked for shape here and for meaning by `core` (rule 5). */
export const RRULE_MAX_LENGTH = 300;

export const eventRowSchema = z.object({
  note_id: z.uuid().nullable().default(null),
  /** The person, for a birthday made from a person field (rule 13). */
  collection_id: z.uuid().nullable().default(null),
  source: eventSourceSchema.default('note'),
  source_field: z.string().max(40).nullable().default(null),
  title: z.string().max(500).nullable().default(null),
  starts_at: isoTimestampSchema,
  all_day: sqliteBooleanSchema.default(false),
  rrule: z.string().max(RRULE_MAX_LENGTH).nullable().default(null),
  location: z.string().max(500).nullable().default(null),
  travel_minutes: z
    .number()
    .int()
    .min(0)
    .max(24 * 60)
    .nullable()
    .default(null),
  nag_until_done: sqliteBooleanSchema.default(false),
  /** A non-repeating event is done here; a repeating one per occurrence (rule 12). */
  done_at: nullableTimestampSchema,
  ...syncedColumnsShape,
});
export type EventRow = z.output<typeof eventRowSchema>;

export const eventOccurrenceRowSchema = z.object({
  event_id: z.uuid(),
  /** Local calendar day of the occurrence, YYYY-MM-DD. */
  occurs_on: z.iso.date(),
  done_at: nullableTimestampSchema,
  snoozed_until: nullableTimestampSchema,
  skipped: sqliteBooleanSchema.default(false),
  ...syncedColumnsShape,
});
export type EventOccurrenceRow = z.output<typeof eventOccurrenceRowSchema>;

export const reminderRowSchema = z.object({
  event_id: z.uuid(),
  /** Minutes before the event, or before the time to leave (reminders rules 1 and 4). */
  offset_minutes: z
    .number()
    .int()
    .min(0)
    .max(60 * 24 * 60),
  ...syncedColumnsShape,
});
export type ReminderRow = z.output<typeof reminderRowSchema>;
