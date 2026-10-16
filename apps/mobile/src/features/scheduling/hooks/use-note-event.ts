import { usePowerSync, useQuery } from '@powersync/react';
import { NOTE_EVENT_SQL, type EventRow } from '../queries';
import { changeEventDate, createNoteEvent, removeEvent, type When } from '../repository';

/** The date of an existing note: add, change or remove it. */
export function useNoteEvent(noteId: string) {
  const db = usePowerSync();
  const events = useQuery<EventRow>(NOTE_EVENT_SQL, [noteId]);
  const event = events.data[0];
  return {
    event,
    when: event ? { startsAt: new Date(event.starts_at), allDay: event.all_day === 1 } : undefined,
    pick: (when: When) =>
      event
        ? changeEventDate(db, event.id, when, new Date())
        : createNoteEvent(db, noteId, when, new Date()),
    remove: async () => {
      if (event) await removeEvent(db, event.id, new Date());
    },
  };
}
