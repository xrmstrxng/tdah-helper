import { useTheme } from '@recto/ui';
import { useLocalSearchParams } from 'expo-router';
import { useIsCollectionHidden } from '../../src/shared/lock/locked-content';
import { LockGate } from '../../src/shared/lock/lock-gate';
import { ScrollView, StyleSheet } from 'react-native';
import { CollectionHeader } from '../../src/features/collections/components/collection-header';
import { CollectionNotes } from '../../src/features/notes/components/collection-notes';
import { PersonFields } from '../../src/features/people/components/person-fields';
import { TagPicker } from '../../src/features/tags/components/tag-picker';
import { SyncStatus } from '../../src/shared/sync/sync-status';

/**
 * A person's page: sections and actions (a person is a collection), details, tags, then the
 * notes about them (people and tags rules 3 to 6, notes and collections rule 19).
 */
export default function PersonRoute() {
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
        <PersonFields personId={id} />
        <TagPicker collectionId={id} />
        <CollectionNotes collectionId={id} />
      </ScrollView>
    </LockGate>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 24, maxWidth: 640, width: '100%', alignSelf: 'center' },
});
