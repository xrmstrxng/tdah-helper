import { Text } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { NoteListRow } from '../queries';
import { NoteListItem } from './note-list-item';

/** The notes written on the picked day, or a calm line when there are none. */
export function DayNotes({ title, notes }: { title: string; notes: readonly NoteListRow[] }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {title}
      </Text>
      {notes.length === 0 ? (
        <Text tone="muted" variant="caption">
          {t('calendar.noNotes')}
        </Text>
      ) : (
        notes.map((note) => (
          <NoteListItem
            key={note.id}
            note={note}
            onOpen={() => {
              router.push({ pathname: '/notes/[id]', params: { id: note.id } });
            }}
          />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 4 },
});
