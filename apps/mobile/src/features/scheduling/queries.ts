export interface EventRow {
  id: string;
  starts_at: string;
  all_day: number;
  rrule: string | null;
  done_at: string | null;
}

/** A note's live event. A note has at most one (a commitment is a note with an event). */
export const NOTE_EVENT_SQL = `
  SELECT id, starts_at, all_day, rrule, done_at
  FROM events
  WHERE note_id = ? AND deleted_at IS NULL
  ORDER BY created_at
  LIMIT 1`;
