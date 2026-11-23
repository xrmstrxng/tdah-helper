import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { formatWhen } from '../format-when';
import { useNoteEvent } from '../hooks/use-note-event';

/** The note's date under its text, apart from the words (scheduling rule 28). */
export function NoteWhenLine({ noteId }: { noteId: string }) {
  const { i18n } = useTranslation();
  const timeZone = useUserTimeZone();
  const { when } = useNoteEvent(noteId);
  if (!when) return null;
  return (
    <Text testID="note-when" variant="label" tone="accent" font="mono">
      {formatWhen(when, i18n.language, timeZone)}
    </Text>
  );
}
