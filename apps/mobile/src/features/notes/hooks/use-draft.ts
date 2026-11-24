import type { CommonPowerSyncDatabase } from '@powersync/common';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { loadDraft, saveDraft, type Draft } from '../repository';

/** Domain: the draft is saved this long after typing stops (mvp-scope, autosave). */
export const DRAFT_DEBOUNCE_MS = 300;

/**
 * The capture draft, which survives the app being killed: written 300 ms after typing stops,
 * immediately when the app goes to the background or the screen closes, and restored on the
 * next open. `now` must be a stable function.
 */
const EMPTY_DRAFT: Draft = { title: '', content: '' };

export function useDraft(db: CommonPowerSyncDatabase, now: () => Date) {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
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

  return {
    draft,
    isRestored,
    update: (change: Partial<Draft>) => {
      const next = { ...latest.current, ...change };
      latest.current = next;
      setDraft(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = undefined;
        void saveDraft(db, next, now());
      }, DRAFT_DEBOUNCE_MS);
    },
    /**
     * Stops the pending save and hands over the text, for saving it as a note. The draft is
     * empty from here on, so a later save (leaving the screen, the app going to the
     * background) never brings the saved note's words back into the next capture.
     */
    take: (): Draft => {
      clearTimeout(timer.current);
      timer.current = undefined;
      const taken = latest.current;
      latest.current = EMPTY_DRAFT;
      setDraft(EMPTY_DRAFT);
      return taken;
    },
  };
}
