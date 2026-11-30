import { usePowerSync } from '@powersync/react';
import { moveNoteToCollection, moveNoteToTrash } from '../repository';

/** What a swiped row can do (notes and collections rule 49): Trash it, or move it. */
export function useNoteSwipeActions() {
  const db = usePowerSync();
  return {
    trash: (noteId: string) => moveNoteToTrash(db, noteId, new Date()),
    move: (noteId: string, collectionId: string) =>
      moveNoteToCollection(db, noteId, collectionId, new Date()),
  };
}
