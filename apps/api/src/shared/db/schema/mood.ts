import { date, index, pgTable, text, uniqueIndex } from 'drizzle-orm/pg-core';
import { syncedColumns } from './synced-columns.js';

/** Mood of the day (docs/domain/mood.md): one row per user and local day, cleared by soft delete. */
export const moodEntries = pgTable(
  'mood_entries',
  {
    ...syncedColumns(),
    localDate: date('local_date', { mode: 'string' }).notNull(),
    // Checked against moodValueSchema by the mood service, like other enums kept as text.
    value: text('value').notNull(),
  },
  (table) => [
    index('mood_entries_user_id_idx').on(table.userId),
    uniqueIndex('mood_entries_user_day_unique').on(table.userId, table.localDate),
  ],
);
