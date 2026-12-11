import { formatLocalDate, getMonthBounds, toLocalDateTime, type CalendarMonth } from '@recto/core';
import { useQuery } from '@powersync/react';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import type { NoteListRow } from '../queries';

/** A day either side covers every timezone when bounding UTC timestamps by local dates. */
const PADDING_MS = 36 * 60 * 60 * 1000;

const NOTES_CREATED_BETWEEN_SQL = `
  SELECT id, title, content, created_at FROM notes
  WHERE deleted_at IS NULL AND created_at BETWEEN ? AND ?
  ORDER BY created_at`;

/** The month's live notes grouped by the local day they were written (mood rule 6). */
export function useNotesByDay(month: CalendarMonth) {
  const timeZone = useUserTimeZone();
  const { first, last } = getMonthBounds(month);
  const from = new Date(Date.parse(`${first}T00:00:00Z`) - PADDING_MS).toISOString();
  const to = new Date(Date.parse(`${last}T23:59:59Z`) + PADDING_MS).toISOString();
  const { data } = useQuery<NoteListRow & { created_at: string }>(NOTES_CREATED_BETWEEN_SQL, [
    from,
    to,
  ]);
  const byDay = new Map<string, NoteListRow[]>();
  for (const note of data) {
    const day = formatLocalDate(toLocalDateTime(new Date(note.created_at), timeZone));
    if (day < first || day > last) continue;
    byDay.set(day, [...(byDay.get(day) ?? []), note]);
  }
  return byDay;
}
