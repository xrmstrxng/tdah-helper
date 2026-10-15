import { Text } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useCollectionNotes } from '../hooks/use-collection-notes';
import { CollectionNoteItem } from './collection-note-item';

/** The notes of one collection, for its page. */
export function CollectionNotes({ collectionId }: { collectionId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const notes = useCollectionNotes(collectionId);
  return (
    <View style={styles.list}>
      {notes.notes.length === 0 && !notes.isLoading ? (
        <Text tone="muted" style={styles.empty}>
          {t('collections.empty')}
        </Text>
      ) : null}
      {notes.notes.map((item) => (
        <CollectionNoteItem
          key={item.note.id}
          item={item}
          actions={notes}
          onOpen={() => {
            router.push({ pathname: '/notes/[id]', params: { id: item.note.id } });
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  empty: { paddingVertical: 24, textAlign: 'center' },
});
