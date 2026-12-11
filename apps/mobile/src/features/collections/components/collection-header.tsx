import { Button, Chip, Text } from '@recto/ui';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useCollection } from '../hooks/use-collection';
import { CollectionOptions } from './collection-options';

/** The top of a collection page: its name, sub-collections and what can be done with it. */
export function CollectionHeader({ collectionId }: { collectionId: string }) {
  const { t } = useTranslation();
  const router = useRouter();
  const collection = useCollection(collectionId);
  const [showOptions, setShowOptions] = useState(false);

  if (collection.isMissing) {
    return <Text tone="muted">{t('errors.collectionNotFound')}</Text>;
  }

  return (
    <View style={styles.header}>
      {/* The name is the page's serif title, so the navigation bar stays empty. */}
      <Stack.Screen options={{ title: '' }} />
      <Text variant="display" accessibilityRole="header">
        {collection.name}
      </Text>
      {collection.children.length > 0 ? (
        <View style={styles.chips}>
          {collection.children.map((child) => (
            <Chip
              key={child.id}
              label={child.name}
              onPress={() => {
                router.push({ pathname: '/collections/[id]', params: { id: child.id } });
              }}
            />
          ))}
        </View>
      ) : null}
      <Button
        testID="collection-new-note"
        label={t('collections.newNote')}
        onPress={() => {
          router.push({ pathname: '/notes/new', params: { collectionId } });
        }}
      />
      <View style={styles.row}>
        {collection.canAddChild ? (
          <Button
            label={collection.isProfile ? t('people.newSection') : t('collections.newSub')}
            variant="quiet"
            onPress={() => {
              router.push({ pathname: '/collections/new', params: { parentId: collectionId } });
            }}
          />
        ) : null}
        <Button
          testID="collection-options"
          label={showOptions ? t('capture.done') : t('collections.options')}
          variant="quiet"
          onPress={() => {
            setShowOptions(!showOptions);
          }}
        />
      </View>
      {showOptions && !collection.isLoading ? (
        <CollectionOptions key={collection.name} collection={collection} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
});
