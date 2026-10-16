import { usePowerSync } from '@powersync/react';
import { useState } from 'react';
import type { CaptureSuggestion } from '../capture-shortcuts';
import { acceptCaptureSuggestion } from '../repository';
import type { CaptureResult } from './use-capture-note';

/** The offers shown after saving; each one disappears once tapped. */
export function useCaptureSuggestions(result: CaptureResult) {
  const db = usePowerSync();
  const [pending, setPending] = useState(result.suggestions);
  return {
    suggestions: pending,
    accept: async (suggestion: CaptureSuggestion) => {
      setPending((current) => current.filter((item) => item !== suggestion));
      await acceptCaptureSuggestion(db, result.noteId, suggestion, new Date());
    },
  };
}
