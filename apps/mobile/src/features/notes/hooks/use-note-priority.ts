import { prioritySchema, type Priority } from '@recto/contracts';
import { usePowerSync, useQuery } from '@powersync/react';
import { NOTE_PRIORITY_SQL } from '../queries';
import { setNotePriority } from '../repository';

/** A note's stored priority and the way to change it (priority rules 1 and 2). */
export function useNotePriority(noteId: string) {
  const db = usePowerSync();
  const rows = useQuery<{ priority: string | null }>(NOTE_PRIORITY_SQL, [noteId]);
  const priority = prioritySchema.catch('normal').parse(rows.data[0]?.priority ?? 'normal');
  return {
    priority,
    set: (next: Priority) => setNotePriority(db, noteId, next, new Date()),
  };
}
