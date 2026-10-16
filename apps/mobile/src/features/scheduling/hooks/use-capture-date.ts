import { usePowerSync } from '@powersync/react';
import { useState } from 'react';
import { createNoteEvent, type When } from '../repository';
import { useDateParser, type ParsedWhen } from './use-date-parser';

/**
 * The date of a note being captured: picked with a chip, or pre-filled from a date typed in
 * the text. One tap undoes the pre-fill, and the same words do not pre-fill again (rule 3).
 */
export function useCaptureDate() {
  const db = usePowerSync();
  const { parse } = useDateParser();
  const [picked, setPicked] = useState<When | undefined>(undefined);
  const [prefill, setPrefill] = useState<ParsedWhen | undefined>(undefined);
  const [dismissedText, setDismissedText] = useState<string | undefined>(undefined);
  const when = picked ?? prefill;

  return {
    when,
    isPrefilled: picked === undefined && prefill !== undefined,
    readText: (text: string) => {
      const mention = parse(text);
      setPrefill(mention && mention.text !== dismissedText ? mention : undefined);
    },
    pick: setPicked,
    clear: () => {
      if (picked === undefined && prefill) setDismissedText(prefill.text);
      setPicked(undefined);
      setPrefill(undefined);
    },
    /** Called once the note exists. */
    save: async (noteId: string) => {
      if (when) await createNoteEvent(db, noteId, when, new Date());
    },
  };
}
