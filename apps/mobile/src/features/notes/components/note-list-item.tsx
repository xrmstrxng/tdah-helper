import { Button, Text, useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';
import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useIsNoteHidden } from '../../../shared/lock/locked-content';
import { useRevealMotion } from '../../../shared/motion/use-reveal-motion';
import { SwipeActions } from '../../../shared/swipe/swipe-actions';
import { DateLine } from '../../../shared/time/date-line';
import { getNotePreview } from '../note-preview';
import { NoteBody } from './note-body';
import { NoteHeading } from './note-heading';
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
  /** Holding the row down, for a dated note: its Done, Postpone and Change date (rule 30). */
  onHold?: (() => void) | undefined;
  action?: { label: string; onPress: () => void } | undefined;
  /** At the right of the text, before the action: the due flag on Home (scheduling rule 29). */
  trailing?: ReactNode;
  /** Shows the heart next to the heading (rule 47). */
  isFavorite?: boolean | undefined;
  /** A dated note already done: a green check next to the heading (scheduling rule 33). */
  isDone?: boolean | undefined;
  /** Just saved: the row glows navy for a moment, then settles. */
  isFresh?: boolean | undefined;
  /** Sliding the row left shows Move and Delete (rule 49). */
  swipe?: { onMove: () => void; onDelete: () => void } | undefined;
}

/** A calm row on a hairline: meta, heading, a two-line preview and at most one quiet action. */
export function NoteListItem({
  note,
  meta,
  dateParts,
  dateLead,
  onOpen,
  onHold,
  action,
  trailing,
  isFavorite = false,
  isDone,
  isFresh = false,
  swipe,
}: NoteListItemProps) {
  const { colors, density, reduceMotion } = useTheme();
  const glow = useSharedValue(0);
  useEffect(() => {
    if (!isFresh || reduceMotion) return;
    glow.set(1);
    glow.set(withTiming(0, { duration: 1400 }));
  }, [isFresh, reduceMotion, glow]);
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.get() }));
  const isHidden = useIsNoteHidden(note.id);
  const preview = getNotePreview(note);
  const { t } = useTranslation();
  // Lock rule 4: a hidden note shows that it is locked, never its words.
  const heading = isHidden ? t('lock.lockedNote') : preview.heading;
  const body = isHidden ? null : preview.body;
  const reveal = useRevealMotion();
  const row = (
    <Animated.View
      {...reveal}
      style={[
        styles.row,
        { borderBottomColor: colors.border, paddingVertical: density === 'compact' ? 8 : 14 },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[styles.glow, { backgroundColor: colors.attBg }, glowStyle]}
      />
      <Pressable
        style={styles.text}
        disabled={!onOpen}
        accessibilityRole={onOpen ? 'link' : undefined}
        accessibilityHint={onHold ? t('occurrence.holdHint') : undefined}
        onPress={onOpen}
        onLongPress={onHold}
      >
        {dateParts ? (
          <DateLine parts={dateParts} lead={dateLead} tone="text" />
        ) : meta ? (
          <Text variant="label" tone="muted">
            {meta}
          </Text>
        ) : null}
        <NoteHeading
          noteId={note.id}
          heading={heading}
          isFavorite={isFavorite}
          isHidden={isHidden}
          isDone={isDone}
        />
        {body ? <NoteBody text={body} /> : null}
      </Pressable>
      {trailing}
      {action ? <Button label={action.label} variant="quiet" onPress={action.onPress} /> : null}
    </Animated.View>
  );
  if (!swipe) return row;
  return (
    <SwipeActions
      actions={[
        { label: t('note.move'), icon: 'folder-outline', onPress: swipe.onMove },
        { label: t('note.delete'), icon: 'trash-outline', tone: 'danger', onPress: swipe.onDelete },
      ]}
    >
      {row}
    </SwipeActions>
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
  glow: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 12 },
});
