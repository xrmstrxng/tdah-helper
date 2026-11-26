import { Button, Text, useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useAttachmentCount } from '../../../shared/attachments/attachment-counts';
import { useIsNoteHidden } from '../../../shared/lock/locked-content';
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
  /** At the right of the text, before the action: the due flag on Home (scheduling rule 29). */
  trailing?: ReactNode;
  /** Shows the heart next to the heading (rule 47). */
  isFavorite?: boolean | undefined;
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
}: NoteListItemProps) {
  const { colors, density } = useTheme();
  const isHidden = useIsNoteHidden(note.id);
  const preview = getNotePreview(note);
  const { t } = useTranslation();
  // Lock rule 4: a hidden note shows that it is locked, never its words.
  const heading = isHidden ? t('lock.lockedNote') : preview.heading;
  const body = isHidden ? null : preview.body;
  const reveal = useRevealMotion();
  const attachmentCount = useAttachmentCount(note.id);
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
          <Text variant="label" tone="muted">
            {meta}
          </Text>
        ) : null}
        <View style={styles.heading}>
          <Text font="bodyStrong" numberOfLines={1} style={styles.headingText}>
            {heading}
          </Text>
          {isFavorite ? (
            <Text variant="caption" tone="late" accessibilityLabel={t('note.favorite')}>
              ♥
            </Text>
          ) : null}
          {attachmentCount > 0 ? (
            <Text
              tone="muted"
              variant="caption"
              accessibilityLabel={t('attachments.count', { count: attachmentCount })}
            >
              {`📎 ${String(attachmentCount)}`}
            </Text>
          ) : null}
        </View>
        {body ? <NoteBody text={body} /> : null}
      </Pressable>
      {trailing}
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
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headingText: { flexShrink: 1 },
});
