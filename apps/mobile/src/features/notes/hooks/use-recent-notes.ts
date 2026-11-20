import { useQuery } from '@powersync/react';
import { RECENT_NOTES_SQL, type RecentNoteRow } from '../queries';

export function useRecentNotes() {
  const notes = useQuery<RecentNoteRow>(RECENT_NOTES_SQL);
  return { notes: notes.data, isLoading: notes.isLoading };
}
