export interface EventRow {
  id: string;
  note_id: string | null;
  starts_at: string;
  all_day: number;
  rrule: string | null;
  done_at: string | null;
  location: string | null;
  travel_minutes: number | null;
  nag_until_done: number;
}

/** A note's live event. A note has at most one (a commitment is a note with an event). */
export const NOTE_EVENT_SQL = `
  SELECT id, note_id, starts_at, all_day, rrule, done_at, location, travel_minutes, nag_until_done
  FROM events
  WHERE note_id = ? AND deleted_at IS NULL
  ORDER BY created_at
  LIMIT 1`;

export interface OccurrenceRecordRow {
  occurs_on: string;
  done_at: string | null;
  snoozed_until: string | null;
  skipped: number;
}

/** Marked occurrences of an event (scheduling rule 10). */
export const OCCURRENCE_RECORDS_SQL = `
  SELECT occurs_on, done_at, snoozed_until, skipped
  FROM event_occurrences
  WHERE event_id = ? AND deleted_at IS NULL`;

export interface ReminderRow {
  id: string;
  offset_minutes: number;
}

export const EVENT_REMINDERS_SQL = `
  SELECT id, offset_minutes FROM reminders
  WHERE event_id = ? AND deleted_at IS NULL
  ORDER BY offset_minutes`;
