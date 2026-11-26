import { usePowerSync, useQuery } from '@powersync/react';
import { NOTE_FAVORITE_SQL } from '../queries';
import { setNoteFavorite } from '../repository';

/** Whether the note wears the heart, and the way to toggle it (rule 47). */
export function useNoteFavorite(noteId: string) {
  const db = usePowerSync();
  const rows = useQuery<{ favorite: number | null }>(NOTE_FAVORITE_SQL, [noteId]);
  const isFavorite = rows.data[0]?.favorite === 1;
  return {
    isFavorite,
    toggle: () => setNoteFavorite(db, noteId, !isFavorite, new Date()),
  };
}
