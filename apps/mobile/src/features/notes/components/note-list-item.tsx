import { Button, Text, radius, useTheme } from '@echodump/ui';
import { Pressable, StyleSheet, View } from 'react-native';
import { getNotePreview } from '../note-preview';
import type { NoteListRow } from '../queries';

interface NoteListItemProps {
  note: NoteListRow;
  /** Opens the note; rows without it (Trash) are read only. */
  onOpen?: (() => void) | undefined;
  action?: { label: string; onPress: () => void } | undefined;
}

/** A calm row: heading, a two-line preview and at most one quiet action. */
export function NoteListItem({ note, onOpen, action }: NoteListItemProps) {
  const { colors } = useTheme();
  const { heading, body } = getNotePreview(note);
  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable
        style={styles.text}
        disabled={!onOpen}
        accessibilityRole={onOpen ? 'link' : undefined}
        onPress={onOpen}
      >
        <Text font="bodyStrong" numberOfLines={1}>
          {heading}
        </Text>
        {body ? (
          <Text tone="muted" variant="caption" numberOfLines={2}>
            {body}
          </Text>
        ) : null}
      </Pressable>
      {action ? <Button label={action.label} variant="quiet" onPress={action.onPress} /> : null}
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
  text: { flex: 1, gap: 2, paddingVertical: 4 },
});
