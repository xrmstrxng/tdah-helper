import { Button, Chip, Text, TextField } from '@echodump/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useCollectionTags } from '../hooks/use-collection-tags';

/** A person's or collection's tags; editing toggles any tag or creates one inline. */
export function TagPicker({ collectionId }: { collectionId: string }) {
  const { t } = useTranslation();
  const tags = useCollectionTags(collectionId);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');

  async function create() {
    if (name.trim() === '') return;
    if (await tags.createAndTag(name)) setName('');
  }

  return (
    <View style={styles.section}>
      <Text font="bodyStrong">{t('tags.title')}</Text>
      <View style={styles.chips}>
        {isEditing
          ? tags.choices.map((choice) => (
              <Chip
                key={choice.id}
                label={choice.name}
                selected={choice.isOn}
                onPress={() => void tags.toggle(choice)}
              />
            ))
          : tags.tags.map((tag) => <Chip key={tag.id} label={tag.name} disabled />)}
        {!isEditing && tags.tags.length === 0 ? (
          <Text tone="muted" variant="caption">
            {t('tags.none')}
          </Text>
        ) : null}
      </View>
      {isEditing ? (
        <TextField
          label={t('tags.newTag')}
          value={name}
          onChangeText={setName}
          error={tags.error ? t(tags.error) : undefined}
          returnKeyType="done"
          onSubmitEditing={() => void create()}
        />
      ) : null}
      <Button
        testID="tags-edit"
        label={isEditing ? t('capture.done') : t('tags.edit')}
        variant="quiet"
        style={styles.toggle}
        onPress={() => {
          setIsEditing(!isEditing);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toggle: { alignSelf: 'flex-start' },
});
