import { Chip, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { ActionSheet } from '../../../shared/sheet/action-sheet';
import { useCaptureCollections } from '../hooks/use-capture-collections';

interface NoteMoveSheetProps {
  /** The note being moved; undefined keeps the sheet closed. */
  noteId: string | undefined;
  onPick: (noteId: string, collectionId: string) => void;
  onClose: () => void;
}

/**
 * "Move to" (notes and collections rule 49): the user's spaces and profile pages as chips.
 * One tap moves the note there and closes the sheet.
 */
export function NoteMoveSheet({ noteId, onPick, onClose }: NoteMoveSheetProps) {
  const { t } = useTranslation();
  const { about, spaces } = useCaptureCollections();
  const group = (title: string, choices: typeof spaces) =>
    choices.length === 0 ? null : (
      <View style={styles.group}>
        <Text variant="label" tone="muted" accessibilityRole="header">
          {title}
        </Text>
        <View style={styles.chips}>
          {choices.map((choice) => (
            <Chip
              key={choice.id}
              label={choice.name}
              onPress={() => {
                if (noteId) onPick(noteId, choice.id);
              }}
            />
          ))}
        </View>
      </View>
    );
  return (
    <ActionSheet
      visible={noteId !== undefined}
      title={t('note.moveTo')}
      onClose={onClose}
      testID="note-move-sheet"
    >
      {group(t('capture.spaces'), spaces)}
      {group(t('capture.about'), about)}
      {spaces.length === 0 && about.length === 0 ? (
        <Text tone="muted">{t('note.nowhereToMove')}</Text>
      ) : (
        <Text tone="muted" variant="caption">
          {t('note.moveHint')}
        </Text>
      )}
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
