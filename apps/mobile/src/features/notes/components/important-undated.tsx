import { Text } from '@recto/ui';
import { useQuery } from '@powersync/react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { IMPORTANT_UNDATED_SQL, type NoteListRow } from '../queries';
import { NoteListItem } from './note-list-item';

/** Home shows at most this many; the rest are one Priority order away on Recaps. */
const LIMIT = 3;

/**
 * Home's "Important, no date" (rule 48): the notes marked Important that have no day, so
 * they do not slip past the agenda. Nothing when there are none.
 */
export function ImportantUndated() {
  const { t } = useTranslation();
  const router = useRouter();
  const notes = useQuery<NoteListRow>(IMPORTANT_UNDATED_SQL, [LIMIT]);
  if (notes.data.length === 0) return null;
  return (
    <View style={styles.section} testID="important-undated">
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('home.importantUndated')}
      </Text>
      {notes.data.map((note) => (
        <NoteListItem
          key={note.id}
          note={note}
          onOpen={() => {
            router.push({ pathname: '/notes/[id]', params: { id: note.id } });
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
});
