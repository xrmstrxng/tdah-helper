import { isProfileModel } from '@recto/contracts';
import { Text, useTheme } from '@recto/ui';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';
import { PeopleList } from '../../src/features/people/components/people-list';
import { TagFilter } from '../../src/features/tags/components/tag-filter';
import { SyncStatus } from '../../src/shared/sync/sync-status';

/** People, pets or places (`?model=`), each a space of profiles. */
export default function PeopleRoute() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ model?: string }>();
  const model = isProfileModel(params.model) ? params.model : 'person';
  const [tagId, setTagId] = useState<string | null>(null);
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Stack.Screen options={{ title: '' }} />
      <SyncStatus />
      <Text variant="display" accessibilityRole="header">
        {t(`spaces.model.${model}`)}
      </Text>
      <TagFilter selectedId={tagId} onSelect={setTagId} />
      <PeopleList tagId={tagId} model={model} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 16,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
});
