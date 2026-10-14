import { usePowerSync, useQuery } from '@powersync/react';
import { TRASH_NOTES_SQL, type NoteListRow } from '../queries';
import { restoreNote } from '../repository';

export function useTrash() {
  const db = usePowerSync();
  const notes = useQuery<NoteListRow>(TRASH_NOTES_SQL);
  return {
    notes: notes.data,
    isLoading: notes.isLoading,
    restore: (id: string) => restoreNote(db, id, new Date()),
  };
}
