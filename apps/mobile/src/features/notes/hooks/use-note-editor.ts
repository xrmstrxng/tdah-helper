import { usePowerSync, useQuery } from '@powersync/react';
import { useEffect, useRef, useState } from 'react';
import { NOTE_SQL, type NoteRow } from '../queries';
import { updateNote, type NoteInput } from '../repository';
import { DRAFT_DEBOUNCE_MS } from './use-capture-note';

const currentTime = () => new Date();

/**
 * Edits an existing note in place. Changes are written 300 ms after typing stops (and right
 * away when leaving the screen), so every collection showing the note sees them (rule 3).
 * The text fields keep their own state once loaded, so a sync arriving mid-typing does not
 * move the cursor. `now` must be a stable function (the default is).
 */
export function useNoteEditor(id: string, now: () => Date = currentTime) {
  const db = usePowerSync();
  const note = useQuery<NoteRow>(NOTE_SQL, [id]);
  const row = note.data[0];
  const [text, setText] = useState<NoteInput | undefined>(undefined);
  const pending = useRef<NoteInput | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  if (text === undefined && row) setText({ title: row.title ?? '', content: row.content ?? '' });

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      if (pending.current) void updateNote(db, id, pending.current, now());
    },
    [db, id, now],
  );

  function change(edit: Partial<NoteInput>): void {
    if (text === undefined) return;
    const next = { ...(pending.current ?? text), ...edit };
    pending.current = next;
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      pending.current = undefined;
      void updateNote(db, id, next, now());
    }, DRAFT_DEBOUNCE_MS);
  }

  return {
    isLoading: note.isLoading,
    isMissing: !note.isLoading && (row === undefined || row.deleted_at !== null),
    title: text?.title ?? '',
    content: text?.content ?? '',
    setTitle: (title: string) => {
      change({ title });
    },
    setContent: (content: string) => {
      change({ content });
    },
  };
}
