import { Button, Text, radius, useTheme } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useTrashedCollections } from '../hooks/use-trashed-collections';

/** Collections in Trash; restoring one brings back its sub-collections too. */
export function TrashedCollections() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const trashed = useTrashedCollections();
  if (trashed.collections.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text font="bodyStrong">{t('collections.title')}</Text>
      {trashed.collections.map((collection) => (
        <View
          key={collection.id}
          style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <Text font="bodyStrong" numberOfLines={1} style={styles.name}>
            {collection.name}
          </Text>
          <Button
            label={t('notes.restore')}
            variant="quiet"
            onPress={() => void trashed.restore(collection.id)}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10, paddingTop: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.control,
    borderWidth: 1,
  },
  name: { flex: 1 },
});
