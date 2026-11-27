import type { Priority } from '@recto/contracts';
import { usePowerSync } from '@powersync/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { planCaptureShortcuts, type CaptureSuggestion } from '../capture-shortcuts';
import { loadShortcutTargets } from '../load-shortcut-targets';
import { applyCapturePlan, clearDraft, createNoteInCollections } from '../repository';
import { useDraft } from './use-draft';
import { emitSaveEcho } from '../../../shared/motion/save-echo';

export { DRAFT_DEBOUNCE_MS } from './use-draft';

export interface CaptureResult {
  noteId: string;
  /** One-tap offers for what the note named but does not exist, or people it mentions. */
  suggestions: CaptureSuggestion[];
}

const currentTime = () => new Date();

/**
 * The capture screen's state: the draft (see `useDraft`) and the picked collections, starting
 * with `collectionId` when capture was opened from one. `now` must be a stable function (the
 * default is).
 */
export function useCaptureNote(collectionId?: string, now: () => Date = currentTime) {
  const { t } = useTranslation();
  const db = usePowerSync();
  const draft = useDraft(db, now);
  const [collectionIds, setCollectionIds] = useState<readonly string[]>(
    collectionId ? [collectionId] : [],
  );
  // Priority rule 13: nothing picked means the collection default decides.
  const [priority, setPriority] = useState<Priority | undefined>(undefined);

  /**
   * Saves the note, applies its shortcuts and clears the draft. `cleanContent` can take words
   * out first, such as a date that became the event. Returns what to offer next, or undefined
   * when there was nothing to save.
   */
  async function finish(
    cleanContent: (content: string) => string = (content) => content,
  ): Promise<CaptureResult | undefined> {
    const { title, content: typed } = draft.take();
    const content = cleanContent(typed);
    const isEmpty = title.trim() === '' && content.trim() === '';
    if (isEmpty) {
      await clearDraft(db);
      return undefined;
    }
    const noteId = await createNoteInCollections(
      db,
      { title, content, priority },
      now(),
      collectionIds,
    );
    await clearDraft(db);
    const targets = await loadShortcutTargets(db, noteId, t);
    const plan = planCaptureShortcuts(`${title}\n${content}`, targets, collectionIds);
    await applyCapturePlan(db, noteId, plan, now());
    emitSaveEcho(noteId);
    return { noteId, suggestions: plan.suggestions };
  }

  return {
    title: draft.draft.title,
    content: draft.draft.content,
    isRestored: draft.isRestored,
    collectionIds,
    setCollectionIds,
    priority,
    setPriority,
    setTitle: (title: string) => {
      draft.update({ title });
    },
    setContent: (content: string) => {
      draft.update({ content });
    },
    finish,
  };
}
