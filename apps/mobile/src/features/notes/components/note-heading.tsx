import Ionicons from '@expo/vector-icons/Ionicons';
import { Text, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useAttachmentCount } from '../../../shared/attachments/attachment-counts';

interface NoteHeadingProps {
  noteId: string;
  heading: string;
  /** Shows the heart next to the heading (rule 47). */
  isFavorite: boolean;
  /** Lock rule 4: a hidden note shows that it is locked. */
  isHidden: boolean;
  /** A dated note already done shows a green check (scheduling rule 33). */
  isDone?: boolean | undefined;
}

/** A row's heading with its small signs: done, favorite, locked, how many attachments. */
export function NoteHeading({ noteId, heading, isFavorite, isHidden, isDone }: NoteHeadingProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const attachmentCount = useAttachmentCount(noteId);
  return (
    <View style={styles.heading}>
      <Text font="bodyStrong" numberOfLines={1} style={styles.headingText}>
        {heading}
      </Text>
      {isDone ? (
        <Ionicons
          testID="note-done"
          name="checkmark-circle"
          size={16}
          color={colors.done}
          accessibilityLabel={t('occurrence.done')}
        />
      ) : null}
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
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headingText: { flexShrink: 1 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
