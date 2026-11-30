import { Button, Chip, Text } from '@recto/ui';
import { useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { ActionSheet } from '../../../shared/sheet/action-sheet';
import { useCaptureCollections } from '../hooks/use-capture-collections';
import { NOTE_COLLECTIONS_SQL } from '../queries';

interface NoteMoveSheetProps {
  /** The note being moved; undefined keeps the sheet closed. */
  noteId: string | undefined;
  /** `null` is the Inbox ("Random stuff"). */
  onPick: (noteId: string, collectionId: string | null) => void;
  onClose: () => void;
}

/**
 * "Move to" (notes and collections rule 49): the user's spaces and profile pages as chips.
 * One tap moves the note there and closes the sheet. A note that is in a space can also go
 * back to Random stuff, a quiet link at the end; a loose note is there already.
 */
export function NoteMoveSheet({ noteId, onPick, onClose }: NoteMoveSheetProps) {
  const { t } = useTranslation();
  const { about, spaces } = useCaptureCollections();
  const memberships = useQuery<{ id: string }>(NOTE_COLLECTIONS_SQL, [noteId ?? '']);
  const isInASpace = memberships.data.length > 0;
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
      <Text tone="muted" variant="caption">
        {t('note.moveHint')}
      </Text>
      {isInASpace ? (
        <Button
          testID="move-inbox"
          label={t('note.backToInbox', { inbox: t('collections.inbox') })}
          variant="quiet"
          size="small"
          style={styles.back}
          onPress={() => {
            if (noteId) onPick(noteId, null);
          }}
        />
      ) : null}
    </ActionSheet>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  back: { alignSelf: 'flex-start' },
});
