import { usePowerSync } from '@powersync/react';
import { moveNoteToCollection, moveNoteToInbox, moveNoteToTrash } from '../repository';

/** What a swiped row can do (notes and collections rule 49): Trash it, or move it. */
export function useNoteSwipeActions() {
  const db = usePowerSync();
  return {
    trash: (noteId: string) => moveNoteToTrash(db, noteId, new Date()),
    /** `null` is the Inbox: out of every space and page. */
    move: (noteId: string, collectionId: string | null) =>
      collectionId === null
        ? moveNoteToInbox(db, noteId, new Date())
        : moveNoteToCollection(db, noteId, collectionId, new Date()),
  };
}
