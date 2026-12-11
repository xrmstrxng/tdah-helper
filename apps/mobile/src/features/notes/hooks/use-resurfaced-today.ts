import { formatLocalDate, pickResurfacedNotes, toLocalDateTime } from '@recto/core';
import { useQuery } from '@powersync/react';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { usePreferences } from '../../../shared/preferences/use-preferences';
import { RESURFACING_POOL_SQL, type ResurfacingNoteRow } from '../../../shared/resurfacing/queries';

/** Today's "remember this?" notes, the same ones the notifications bring (rules 16 and 17). */
export function useResurfacedToday() {
  const timeZone = useUserTimeZone();
  const { preferences } = usePreferences();
  const { data, isLoading } = useQuery<ResurfacingNoteRow>(RESURFACING_POOL_SQL);
  const today = formatLocalDate(toLocalDateTime(new Date(), timeZone));
  return {
    isLoading,
    notes: pickResurfacedNotes(data, today, preferences.resurfacing_daily_limit),
  };
}
