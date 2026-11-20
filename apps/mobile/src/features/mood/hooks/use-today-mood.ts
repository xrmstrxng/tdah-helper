import { calculateNextMood, formatLocalDate, toLocalDateTime } from '@recto/core';
import { moodValueSchema, type MoodValue } from '@recto/contracts';
import { usePowerSync, useQuery } from '@powersync/react';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { useNow } from '../../../shared/time/use-now';
import { MOOD_FOR_DAY_SQL, type MoodEntryRow } from '../queries';
import { saveMood } from '../repository';

/** Checks for a new day each minute, so the picker resets after midnight. */
const REFRESH_MS = 60_000;

/** Today's mood in the user's timezone (mood rule 2), and one tap to pick, change or clear it. */
export function useTodayMood() {
  const db = usePowerSync();
  const timeZone = useUserTimeZone();
  const now = useNow(REFRESH_MS);
  const localDate = formatLocalDate(toLocalDateTime(now, timeZone));
  const rows = useQuery<MoodEntryRow>(MOOD_FOR_DAY_SQL, [localDate]);
  const row = rows.data[0];
  const parsed = moodValueSchema.safeParse(row?.value);
  const mood = row && row.deleted_at === null && parsed.success ? parsed.data : undefined;
  return {
    mood,
    tap: (tapped: MoodValue) =>
      saveMood(db, localDate, calculateNextMood(mood, tapped), new Date()),
  };
}
