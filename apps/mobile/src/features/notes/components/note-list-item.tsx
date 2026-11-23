import { Button, Text, useTheme } from '@recto/ui';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';
import { useRevealMotion } from '../../../shared/motion/use-reveal-motion';
import { DateLine } from '../../../shared/time/date-line';
import { getNotePreview } from '../note-preview';
import { NoteBody } from './note-body';
import type { NoteListRow } from '../queries';

interface NoteListItemProps {
  note: NoteListRow;
  /** Mono meta line above the text, for example the time. */
  meta?: string | undefined;
  /** The note's date, shown as "terça • 24 de nov • 09:00" instead of `meta`. */
  dateParts?: readonly string[] | undefined;
  /** A word before the date, such as "Para". */
  dateLead?: string | undefined;
  /** Opens the note; rows without it (Trash) are read only. */
  onOpen?: (() => void) | undefined;
  action?: { label: string; onPress: () => void } | undefined;
}

/** A calm row on a hairline: meta, heading, a two-line preview and at most one quiet action. */
export function NoteListItem({
  note,
  meta,
  dateParts,
  dateLead,
  onOpen,
  action,
}: NoteListItemProps) {
  const { colors, density } = useTheme();
  const { heading, body } = getNotePreview(note);
  const reveal = useRevealMotion();
  return (
    <Animated.View
      {...reveal}
      style={[
        styles.row,
        { borderBottomColor: colors.border, paddingVertical: density === 'compact' ? 8 : 14 },
      ]}
    >
      <Pressable
        style={styles.text}
        disabled={!onOpen}
        accessibilityRole={onOpen ? 'link' : undefined}
        onPress={onOpen}
      >
        {dateParts ? (
          <DateLine parts={dateParts} lead={dateLead} tone="text" />
        ) : meta ? (
          <Text variant="label" tone="muted" font="mono">
            {meta}
          </Text>
        ) : null}
        <Text font="bodyStrong" numberOfLines={1}>
          {heading}
        </Text>
        {body ? <NoteBody text={body} /> : null}
      </Pressable>
      {action ? <Button label={action.label} variant="quiet" onPress={action.onPress} /> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  text: { flex: 1, gap: 4 },
});
