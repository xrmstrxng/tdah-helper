import { Button, Text, radius, useTheme } from '@echodump/ui';
import { StyleSheet, View } from 'react-native';
import { getNotePreview } from '../note-preview';
import type { NoteListRow } from '../queries';

interface NoteListItemProps {
  note: NoteListRow;
  actionLabel: string;
  onAction: () => void;
}

/** A calm row: heading, a two-line preview and one quiet action. */
export function NoteListItem({ note, actionLabel, onAction }: NoteListItemProps) {
  const { colors } = useTheme();
  const { heading, body } = getNotePreview(note);
  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.text}>
        <Text font="bodyStrong" numberOfLines={1}>
          {heading}
        </Text>
        {body ? (
          <Text tone="muted" variant="caption" numberOfLines={2}>
            {body}
          </Text>
        ) : null}
      </View>
      <Button label={actionLabel} variant="quiet" onPress={onAction} />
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
  text: { flex: 1, gap: 2 },
});
