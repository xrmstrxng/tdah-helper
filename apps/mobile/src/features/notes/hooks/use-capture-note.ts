import { usePowerSync } from '@powersync/react';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useTranslation } from 'react-i18next';
import { planCaptureShortcuts, type CaptureSuggestion } from '../capture-shortcuts';
import { loadShortcutTargets } from '../load-shortcut-targets';
import {
  addNoteToCollection,
  applyCapturePlan,
  clearDraft,
  createNote,
  loadDraft,
  saveDraft,
  type Draft,
} from '../repository';

export interface CaptureResult {
  noteId: string;
  /** One-tap offers for what the note named but does not exist, or people it mentions. */
  suggestions: CaptureSuggestion[];
}

/** Domain: the draft is saved this long after typing stops (mvp-scope, autosave). */
export const DRAFT_DEBOUNCE_MS = 300;

const currentTime = () => new Date();

/**
 * The capture screen's state. The draft survives the app being killed: it is written 300 ms
 * after typing stops and immediately when the app goes to the background, and restored on
 * the next open. The note goes in the picked collections, starting with `collectionId` when
 * capture was opened from one. `now` must be a stable function (the default is).
 */
export function useCaptureNote(collectionId?: string, now: () => Date = currentTime) {
  const { t } = useTranslation();
  const db = usePowerSync();
  const [draft, setDraft] = useState<Draft>({ title: '', content: '' });
  const [isRestored, setIsRestored] = useState(false);
  const [collectionIds, setCollectionIds] = useState<readonly string[]>(
    collectionId ? [collectionId] : [],
  );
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

  /**
   * Saves the note, applies its shortcuts and clears the draft. Returns what to offer next,
   * or undefined when there was nothing to save.
   */
  async function finish(): Promise<CaptureResult | undefined> {
    clearTimeout(timer.current);
    timer.current = undefined;
    const { title, content } = latest.current;
    const isEmpty = title.trim() === '' && content.trim() === '';
    if (isEmpty) {
      await clearDraft(db);
      return undefined;
    }
    const [first, ...others] = collectionIds;
    const noteId = await createNote(db, { title, content }, now(), first);
    for (const other of others) await addNoteToCollection(db, noteId, other, now());
    await clearDraft(db);
    const targets = await loadShortcutTargets(db, noteId, t);
    const plan = planCaptureShortcuts(
      `${title}
${content}`,
      targets,
    );
    await applyCapturePlan(db, noteId, plan, now());
    return { noteId, suggestions: plan.suggestions };
  }

  return {
    title: draft.title,
    content: draft.content,
    isRestored,
    collectionIds,
    setCollectionIds,
    setTitle: (title: string) => {
      updateDraft({ title });
    },
    setContent: (content: string) => {
      updateDraft({ content });
    },
    finish,
  };
}
