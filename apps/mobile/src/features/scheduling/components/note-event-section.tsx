import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useNoteEvent } from '../hooks/use-note-event';
import { DateChips } from './date-chips';
import { OccurrenceActions } from './occurrence-actions';
import { RemindersSection } from './reminders-section';
import { RepetitionSection } from './repetition-section';

/** "When" on a note's page: adding a date makes the note a commitment (scheduling rule 1). */
export function NoteEventSection({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const event = useNoteEvent(noteId);
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('when.title')}
      </Text>
      <DateChips
        when={event.when}
        onPick={(when) => void event.pick(when)}
        onClear={() => void event.remove()}
      />
      {event.event ? (
        <>
          <OccurrenceActions event={event.event} />
          <RepetitionSection key={event.event.id} event={event.event} />
          <RemindersSection key={`r-${event.event.id}`} event={event.event} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Date, next occurrence, repetition and reminders read as separate steps.
  section: { gap: 24 },
});
