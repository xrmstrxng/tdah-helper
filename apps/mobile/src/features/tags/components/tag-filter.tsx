import { Chip } from '@echodump/ui';
import { useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';
import { TAGS_SQL, type TagRow } from '../queries';

interface TagFilterProps {
  selectedId: string | null;
  onSelect: (tagId: string | null) => void;
}

/** One tag at a time filters a list (people and tags rule 18). Hidden until a tag exists. */
export function TagFilter({ selectedId, onSelect }: TagFilterProps) {
  const { t } = useTranslation();
  const tags = useQuery<TagRow>(TAGS_SQL);
  if (tags.data.length === 0) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      <Chip
        label={t('tags.all')}
        selected={selectedId === null}
        onPress={() => {
          onSelect(null);
        }}
      />
      {tags.data.map((tag) => (
        <Chip
          key={tag.id}
          label={tag.name}
          selected={selectedId === tag.id}
          onPress={() => {
            onSelect(selectedId === tag.id ? null : tag.id);
          }}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8 },
});
