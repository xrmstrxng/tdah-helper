export interface MoodEntryRow {
  id: string;
  value: string;
  deleted_at: string | null;
}

/** The month's live moods, by local date (mood rule 5). */
export const MOODS_BETWEEN_SQL = `
  SELECT local_date, value FROM mood_entries
  WHERE deleted_at IS NULL AND local_date BETWEEN ? AND ?`;

/** The day's row, live or cleared: clearing keeps the row so the day keeps one (mood rule 2). */
export const MOOD_FOR_DAY_SQL = `
  SELECT id, value, deleted_at FROM mood_entries WHERE local_date = ? LIMIT 1`;
