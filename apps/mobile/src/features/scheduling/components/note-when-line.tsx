import { useTranslation } from 'react-i18next';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { DateLine } from '../../../shared/time/date-line';
import { formatDateParts } from '../../../shared/time/format-date-parts';
import { useNoteEvent } from '../hooks/use-note-event';

/** The note's date under its text, apart from the words (scheduling rule 28). */
export function NoteWhenLine({ noteId }: { noteId: string }) {
  const { i18n } = useTranslation();
  const timeZone = useUserTimeZone();
  const { when } = useNoteEvent(noteId);
  if (!when) return null;
  return (
    <DateLine
      testID="note-when"
      tone="text"
      parts={formatDateParts(when.startsAt, {
        locale: i18n.language,
        timeZone,
        withTime: !when.allDay,
      })}
    />
  );
}
