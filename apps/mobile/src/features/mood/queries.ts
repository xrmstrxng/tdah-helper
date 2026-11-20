export interface MoodEntryRow {
  id: string;
  value: string;
  deleted_at: string | null;
}

/** The day's row, live or cleared: clearing keeps the row so the day keeps one (mood rule 2). */
export const MOOD_FOR_DAY_SQL = `
  SELECT id, value, deleted_at FROM mood_entries WHERE local_date = ? LIMIT 1`;
