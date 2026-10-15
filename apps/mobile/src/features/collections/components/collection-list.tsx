import { Button, Chip, Text } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { getCollectionName } from '../../../shared/collections/collection-name';
import { useCollections } from '../hooks/use-collections';
import type { CollectionRow as Row } from '../queries';
import { CollectionRow } from './collection-row';

/** Every collection as an indented tree, pinned ones first (rule 11). */
export function CollectionList({ tagId }: { tagId: string | null }) {
  const { t } = useTranslation();
  const router = useRouter();
  const collections = useCollections(tagId);
  const open = (row: Row) => {
    // The Inbox has its own list: notes that are in no other collection (rule 2).
    if (row.system_key === 'inbox') router.push('/inbox');
    else router.push({ pathname: '/collections/[id]', params: { id: row.id } });
  };

  return (
    <View style={styles.content}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 20 },
  section: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
