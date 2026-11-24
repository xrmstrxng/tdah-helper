import { useTheme } from '@recto/ui';
import { useLocalSearchParams } from 'expo-router';
import { useIsCollectionHidden } from '../../src/shared/lock/locked-content';
import { LockGate } from '../../src/shared/lock/lock-gate';
import { ScrollView, StyleSheet } from 'react-native';
import { CollectionHeader } from '../../src/features/collections/components/collection-header';
import { CollectionNotes } from '../../src/features/notes/components/collection-notes';
import { TagPicker } from '../../src/features/tags/components/tag-picker';
import { SyncStatus } from '../../src/shared/sync/sync-status';

/** A collection page: the collection's own controls, its notes, then its tags. */
export default function CollectionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const isHidden = useIsCollectionHidden(id);
  return (
    <LockGate hidden={isHidden}>
      <ScrollView
        key={id}
        style={{ backgroundColor: colors.bg }}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <SyncStatus />
        <CollectionHeader collectionId={id} />
        <CollectionNotes collectionId={id} />
        <TagPicker collectionId={id} />
      </ScrollView>
    </LockGate>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 20, maxWidth: 640, width: '100%', alignSelf: 'center' },
});
