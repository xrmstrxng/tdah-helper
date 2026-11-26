import { ratingSchema } from '@recto/contracts';
import { usePowerSync, useQuery } from '@powersync/react';
import { NOTE_RATING_SQL } from '../queries';
import { setNoteRating } from '../repository';

/** A note's rating, 1 to 5 stars or none, and the way to change it (rule 45). */
export function useNoteRating(noteId: string) {
  const db = usePowerSync();
  const rows = useQuery<{ rating: number | null }>(NOTE_RATING_SQL, [noteId]);
  const rating = ratingSchema
    .nullable()
    .catch(null)
    .parse(rows.data[0]?.rating ?? null);
  return {
    rating,
    set: (next: number | null) => setNoteRating(db, noteId, next, new Date()),
  };
}
