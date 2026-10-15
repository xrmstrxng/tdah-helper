import { Button, Chip, Text, useTheme } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { getCollectionName } from '../../../shared/collections/collection-name';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useCollections } from '../hooks/use-collections';
import type { CollectionRow as Row } from '../queries';
import { CollectionRow } from './collection-row';

/** Every collection as an indented tree, pinned ones first (rule 11). */
export function CollectionsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const collections = useCollections();
  const open = (row: Row) => {
    // The Inbox has its own list: notes that are in no other collection (rule 2).
    if (row.system_key === 'inbox') router.push('/inbox');
    else router.push({ pathname: '/collections/[id]', params: { id: row.id } });
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <SyncStatus />
      {collections.pinned.length > 0 ? (
        <View style={styles.section}>
          <Text font="bodyStrong">{t('collections.pinned')}</Text>
          <View style={styles.chips}>
            {collections.pinned.map((row) => (
              <Chip
                key={row.id}
                label={getCollectionName(row, t)}
                onPress={() => {
                  open(row);
                }}
              />
            ))}
          </View>
        </View>
      ) : null}
      <View style={styles.section}>
        {collections.tree.map(({ row, depth }) => (
          <CollectionRow
            key={row.id}
            name={getCollectionName(row, t)}
            depth={depth}
            onPress={() => {
              open(row);
            }}
          />
        ))}
      </View>
      <Button
        testID="collections-new"
        label={t('collections.new')}
        variant="secondary"
        onPress={() => {
          router.push('/collections/new');
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 20, maxWidth: 640, width: '100%', alignSelf: 'center' },
  section: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
