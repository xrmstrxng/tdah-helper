import { calculateLaterStart } from '@recto/core';
import { usePowerSync } from '@powersync/react';
import { useState } from 'react';
import { createNoteEvent, type When } from '../repository';
import { useDateParser, type ParsedWhen } from './use-date-parser';

/** How a captured note comes back (scheduling rule 25). */
export type EchoMode = 'time' | 'later';

/**
 * The echo of a note being captured: a date picked with a chip or pre-filled from a date
 * typed in the text ("At a time"), or "Later", where the app picks the day. One tap undoes
 * the pre-fill, and the same words do not pre-fill again (rule 18).
 */
export function useCaptureDate() {
  const db = usePowerSync();
  const { parse, timeZone } = useDateParser();
  const [picked, setPicked] = useState<When | undefined>(undefined);
  const [prefill, setPrefill] = useState<ParsedWhen | undefined>(undefined);
  const [dismissedText, setDismissedText] = useState<string | undefined>(undefined);
  const [isLater, setIsLater] = useState(false);
  const when = isLater ? undefined : (picked ?? prefill);
  const mode: EchoMode | undefined = isLater ? 'later' : when ? 'time' : undefined;

  return {
    when,
    mode,
    isPrefilled: !isLater && picked === undefined && prefill !== undefined,
    /** The words read as the date, while they are the note's date (scheduling rule 28). */
    mentionText: !isLater && picked === undefined ? prefill?.text : undefined,
    readText: (text: string) => {
      const mention = parse(text);
      setPrefill(mention && mention.text !== dismissedText ? mention : undefined);
    },
    pick: (next: When) => {
      setIsLater(false);
      setPicked(next);
    },
    pickLater: () => {
      setIsLater(true);
    },
    clear: () => {
      if (picked === undefined && prefill) setDismissedText(prefill.text);
      setIsLater(false);
      setPicked(undefined);
      setPrefill(undefined);
    },
    /** Called once the note exists. */
    save: async (noteId: string) => {
      const now = new Date();
      if (isLater) {
        const startsAt = calculateLaterStart(now, timeZone);
        await createNoteEvent(db, noteId, { startsAt, allDay: true, source: 'later' }, now);
      } else if (when) {
        await createNoteEvent(db, noteId, when, now);
      }
    },
  };
}
