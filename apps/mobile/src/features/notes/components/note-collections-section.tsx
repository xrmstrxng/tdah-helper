import { Button, Chip, Text } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useNoteCollections } from '../hooks/use-note-collections';

/** The note's collections as chips; editing shows every collection to toggle. */
export function NoteCollectionsSection({ noteId }: { noteId: string }) {
  const { t } = useTranslation();
  const collections = useNoteCollections(noteId);
  const [isEditing, setIsEditing] = useState(false);
  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('note.collections')}
      </Text>
      <View style={styles.chips}>
        {isEditing ? (
          collections.choices.map((choice) => (
            <Chip
              key={choice.id}
              label={choice.name}
              selected={choice.isMember}
              onPress={() => void collections.toggle(choice)}
            />
          ))
        ) : collections.members.length === 0 ? (
          <Text tone="muted" variant="caption">
            {t('note.noCollections')}
          </Text>
        ) : (
          collections.members.map((member) => <Chip key={member.id} label={member.name} disabled />)
        )}
      </View>
      <Button
        testID="note-edit-collections"
        label={isEditing ? t('capture.done') : t('note.editCollections')}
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
  section: { gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toggle: { alignSelf: 'flex-start' },
});
