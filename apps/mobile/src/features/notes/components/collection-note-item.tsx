import { Chip, Text, radius, useTheme } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import type { CollectionNote, useCollectionNotes } from '../hooks/use-collection-notes';
import { getNotePreview } from '../note-preview';
import { Checkbox } from './checkbox';

interface CollectionNoteItemProps {
  item: CollectionNote;
  actions: ReturnType<typeof useCollectionNotes>;
  onOpen: () => void;
}

/** A note in a collection, with the one-tap controls its kind has (rule 5). */
export function CollectionNoteItem({ item, actions, onOpen }: CollectionNoteItemProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { note, view } = item;
  const { heading, body } = getNotePreview(note);
  const isDone = view.kind === 'shopping_item' && view.fields.checked;
  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {view.kind === 'shopping_item' ? (
        <Checkbox
          checked={view.fields.checked}
          label={heading}
          onPress={() => void actions.toggleChecked(note.id, view.fields)}
        />
      ) : null}
      <View style={styles.main}>
        <Pressable accessibilityRole="link" onPress={onOpen} style={styles.text}>
          <Text
            font="bodyStrong"
            numberOfLines={1}
            tone={isDone ? 'muted' : 'text'}
            style={isDone ? styles.done : undefined}
          >
            {heading}
          </Text>
          {body ? (
            <Text tone="muted" variant="caption" numberOfLines={2}>
              {body}
            </Text>
          ) : null}
        </Pressable>
        {view.kind === 'idea' ? (
          <View style={styles.chips}>
            <Chip
              label={t(`noteFields.ideaStatus.${view.fields.status}`)}
              onPress={() => void actions.advanceIdeaStatus(note.id, view.fields)}
            />
          </View>
        ) : null}
        {view.kind === 'artwork' ? (
          <View style={styles.chips}>
            <Chip
              label={
                view.fields.type
                  ? t(`noteFields.artworkType.${view.fields.type}`)
                  : t('noteFields.chooseType')
              }
              onPress={() => void actions.advanceArtworkType(note.id, view.fields)}
            />
            <Chip
              label={t(`noteFields.artworkStatus.${view.fields.status}`)}
              onPress={() => void actions.advanceArtworkStatus(note.id, view.fields)}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.control,
    borderWidth: 1,
  },
  main: { flex: 1, gap: 8 },
  text: { gap: 2, paddingVertical: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  done: { textDecorationLine: 'line-through' },
});
