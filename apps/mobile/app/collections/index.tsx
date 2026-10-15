import { useTheme } from '@echodump/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { CollectionList } from '../../src/features/collections/components/collection-list';
import { TagFilter } from '../../src/features/tags/components/tag-filter';
import { SyncStatus } from '../../src/shared/sync/sync-status';

export default function CollectionsRoute() {
  const { colors } = useTheme();
  const [tagId, setTagId] = useState<string | null>(null);
  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <SyncStatus />
      <TagFilter selectedId={tagId} onSelect={setTagId} />
      <CollectionList tagId={tagId} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 20, maxWidth: 640, width: '100%', alignSelf: 'center' },
});
