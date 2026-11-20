import { z } from 'zod';
import { syncedColumnsShape } from '../sync/columns.js';

/** Mood of the day, from best to worst (mood rule 1). */
export const moodValues = ['great', 'good', 'okay', 'low', 'rough'] as const;
export const moodValueSchema = z.enum(moodValues);
export type MoodValue = z.infer<typeof moodValueSchema>;

/** One row per user and local day (mood rule 2). Mood data never feeds any AI path (rule 4). */
export const moodEntryRowSchema = z.object({
  local_date: z.iso.date(),
  value: moodValueSchema,
  ...syncedColumnsShape,
});
export type MoodEntryRow = z.output<typeof moodEntryRowSchema>;
