import { useTheme } from '@echodump/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { PeopleList } from '../../src/features/people/components/people-list';
import { TagFilter } from '../../src/features/tags/components/tag-filter';
import { SyncStatus } from '../../src/shared/sync/sync-status';

export default function PeopleRoute() {
  const { colors } = useTheme();
  const [tagId, setTagId] = useState<string | null>(null);
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <SyncStatus />
      <TagFilter selectedId={tagId} onSelect={setTagId} />
      <PeopleList tagId={tagId} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16, maxWidth: 640, width: '100%', alignSelf: 'center' },
});
