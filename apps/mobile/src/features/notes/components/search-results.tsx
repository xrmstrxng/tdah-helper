import { Text } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { NoteListRow } from '../queries';
import { NoteListItem } from './note-list-item';

/** Works offline: finds "aniversário" from "aniversario", and with a typo. */
export function SearchResults({ results }: { results: readonly NoteListRow[] }) {
  const { t } = useTranslation();
  const router = useRouter();
  if (results.length === 0) {
    return (
      <Text tone="muted" style={styles.empty}>
        {t('search.noResults')}
      </Text>
    );
  }
  return (
    <View>
      {results.map((note) => (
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
  empty: { paddingVertical: 24, textAlign: 'center' },
});
