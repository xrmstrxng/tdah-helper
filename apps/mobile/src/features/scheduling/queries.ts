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

export interface SchedulableEventRow {
  id: string;
  note_id: string | null;
  collection_id: string | null;
  source: string;
  starts_at: string;
  all_day: number;
  rrule: string | null;
  travel_minutes: number | null;
  nag_until_done: number;
  done_at: string | null;
  note_title: string | null;
  note_content: string | null;
  note_priority: string | null;
  /** 1 when the note is in a collection whose default priority is Important (a bill). */
  is_bill: number;
  person_name: string | null;
  /** The person field that made the event, such as `birthday` (scheduling rule 13). */
  source_field: string | null;
}

/** Every live event whose note or person is live: what notifications are planned from. */
export const SCHEDULABLE_EVENTS_SQL = `
  SELECT e.id, e.note_id, e.collection_id, e.source, e.source_field, e.starts_at, e.all_day,
    e.rrule, e.travel_minutes, e.nag_until_done, e.done_at,
    n.title AS note_title, n.content AS note_content, n.priority AS note_priority,
    c.name AS person_name,
    EXISTS (
      SELECT 1 FROM note_collections nc
      JOIN collections bc ON bc.id = nc.collection_id
      WHERE nc.note_id = e.note_id AND nc.deleted_at IS NULL AND bc.deleted_at IS NULL
        AND bc.default_priority = 'high'
    ) AS is_bill
  FROM events e
  LEFT JOIN notes n ON n.id = e.note_id
  LEFT JOIN collections c ON c.id = e.collection_id
  WHERE e.deleted_at IS NULL
    AND (e.note_id IS NULL OR n.deleted_at IS NULL)
    AND (e.collection_id IS NULL OR c.deleted_at IS NULL)`;

export interface ReminderOffsetRow {
  event_id: string;
  offset_minutes: number;
}

export const LIVE_REMINDERS_SQL = `
  SELECT event_id, offset_minutes FROM reminders WHERE deleted_at IS NULL`;

export interface EventOccurrenceRow extends OccurrenceRecordRow {
  event_id: string;
}

export const LIVE_OCCURRENCE_RECORDS_SQL = `
  SELECT event_id, occurs_on, done_at, snoozed_until, skipped
  FROM event_occurrences WHERE deleted_at IS NULL`;
