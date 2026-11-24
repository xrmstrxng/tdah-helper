import { getMonthBounds, type CalendarMonth } from '@recto/core';
import { moodValueSchema, type MoodValue } from '@recto/contracts';
import { useQuery } from '@powersync/react';
import { MOODS_BETWEEN_SQL } from '../queries';

/** Each day's mood in the month (mood rule 5). */
export function useMoodMonth(month: CalendarMonth): ReadonlyMap<string, MoodValue> {
  const { first, last } = getMonthBounds(month);
  const { data } = useQuery<{ local_date: string; value: string }>(MOODS_BETWEEN_SQL, [
    first,
    last,
  ]);
  const moods = new Map<string, MoodValue>();
  for (const row of data) {
    const value = moodValueSchema.safeParse(row.value);
    if (value.success) moods.set(row.local_date, value.data);
  }
  return moods;
}
