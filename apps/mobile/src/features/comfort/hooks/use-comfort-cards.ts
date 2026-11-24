import { formatLocalDate, orderForDay, toLocalDateTime } from '@recto/core';
import { useQuery } from '@powersync/react';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { usePreferences } from '../../../shared/preferences/use-preferences';
import { COMFORT_NOTES_SQL, type ComfortNoteRow } from '../queries';

/** The hard day cards: comfort notes in today's order (notes and collections rule 23). */
export function useComfortCards() {
  const timeZone = useUserTimeZone();
  const { preferences } = usePreferences();
  const { data, isLoading } = useQuery<ComfortNoteRow>(COMFORT_NOTES_SQL);
  const today = formatLocalDate(toLocalDateTime(new Date(), timeZone));
  return {
    isEnabled: preferences.hard_day_mode,
    isLoading,
    cards: orderForDay(data, today),
  };
}
