import { usePowerSync } from '@powersync/react';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { clearDraft, createNote, loadDraft, saveDraft, type Draft } from '../repository';

/** Domain: the draft is saved this long after typing stops (mvp-scope, autosave). */
export const DRAFT_DEBOUNCE_MS = 300;

const currentTime = () => new Date();

/**
 * The capture screen's state. The draft survives the app being killed: it is written 300 ms
 * after typing stops and immediately when the app goes to the background, and restored on
 * the next open. With `collectionId` the note is created in that collection. `now` must be
 * a stable function (the default is).
 */
export function useCaptureNote(collectionId?: string, now: () => Date = currentTime) {
  const db = usePowerSync();
  const [draft, setDraft] = useState<Draft>({ title: '', content: '' });
  const [isRestored, setIsRestored] = useState(false);
  const latest = useRef(draft);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    void loadDraft(db).then((stored) => {
      if (stored) {
        latest.current = stored;
        setDraft(stored);
      }
      setIsRestored(true);
    });
  }, [db]);

  // Leaving the app (or the OS killing it later) must not lose what was just typed.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') return;
      clearTimeout(timer.current);
      void saveDraft(db, latest.current, now());
    });
    return () => {
      subscription.remove();
    };
  }, [db, now]);

  // Leaving the screen before the debounce fires saves right away instead of dropping it.
  useEffect(
    () => () => {
      if (timer.current === undefined) return;
      clearTimeout(timer.current);
      void saveDraft(db, latest.current, now());
    },
    [db, now],
  );

  function updateDraft(change: Partial<Draft>): void {
    const next = { ...latest.current, ...change };
    latest.current = next;
    setDraft(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      void saveDraft(db, next, now());
    }, DRAFT_DEBOUNCE_MS);
  }

  /** Saves the note and clears the draft. Returns false when there was nothing to save. */
  async function finish(): Promise<boolean> {
    clearTimeout(timer.current);
    timer.current = undefined;
    const { title, content } = latest.current;
    const isEmpty = title.trim() === '' && content.trim() === '';
    if (!isEmpty) await createNote(db, { title, content }, now(), collectionId);
    await clearDraft(db);
    return !isEmpty;
  }

  return {
    title: draft.title,
    content: draft.content,
    isRestored,
    setTitle: (title: string) => {
      updateDraft({ title });
    },
    setContent: (content: string) => {
      updateDraft({ content });
    },
    finish,
  };
}
