import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, Text, useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useAttachmentCount } from '../../../shared/attachments/attachment-counts';
import { useIsNoteHidden } from '../../../shared/lock/locked-content';
import { useRevealMotion } from '../../../shared/motion/use-reveal-motion';
import { SwipeActions } from '../../../shared/swipe/swipe-actions';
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
  /** At the right of the text, before the action: the due flag on Home (scheduling rule 29). */
  trailing?: ReactNode;
  /** Shows the heart next to the heading (rule 47). */
  isFavorite?: boolean | undefined;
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
  action,
  trailing,
  isFavorite = false,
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
  const attachmentCount = useAttachmentCount(note.id);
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
        onPress={onOpen}
      >
        {dateParts ? (
          <DateLine parts={dateParts} lead={dateLead} tone="text" />
        ) : meta ? (
          <Text variant="label" tone="muted">
            {meta}
          </Text>
        ) : null}
        <View style={styles.heading}>
          <Text font="bodyStrong" numberOfLines={1} style={styles.headingText}>
            {heading}
          </Text>
          {isFavorite ? (
            <Ionicons
              name="heart"
              size={14}
              color={colors.late}
              accessibilityLabel={t('note.favorite')}
            />
          ) : null}
          {isHidden ? <Ionicons name="lock-closed-outline" size={14} color={colors.muted} /> : null}
          {attachmentCount > 0 ? (
            <View
              style={styles.count}
              accessible
              accessibilityLabel={t('attachments.count', { count: attachmentCount })}
            >
              <Ionicons name="attach-outline" size={14} color={colors.muted} />
              <Text tone="muted" variant="caption">
                {String(attachmentCount)}
              </Text>
            </View>
          ) : null}
        </View>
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
        { label: t('note.moveTo'), icon: 'folder-outline', onPress: swipe.onMove },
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
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headingText: { flexShrink: 1 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
