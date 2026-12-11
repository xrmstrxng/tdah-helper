import type { TFunction } from 'i18next';
import { Button, Text, radius, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useIsNoteHidden } from '../../../shared/lock/locked-content';
import { tapSuccess } from '../../../shared/motion/haptics';
import { useRevealMotion } from '../../../shared/motion/use-reveal-motion';
import { DateLine } from '../../../shared/time/date-line';
import { formatDateParts } from '../../../shared/time/format-date-parts';
import type { TodayItem } from '../hooks/use-today';
import type { PostponeOutcome } from '../postpone-occurrence';
import type { When } from '../repository';
import { PostponeControl } from './postpone-control';

/** Priority rule 8: the strong card, a marked row, or plain text. */
export type HighlightLevel = 'now' | 'attention' | 'calm';

/**
 * The date line's words and color. Overdue is wine, said in words as well (priority rule 10:
 * never color alone); a highlighted row that is not late is navy with its reason; a calm one
 * is grey, saying only "Done" when it is.
 */
function describeDateLine(item: TodayItem, level: HighlightLevel, t: TFunction) {
  const isDone = item.status === 'done';
  const isLate = item.isOverdue && !isDone;
  if (isLate) return { isLate, tone: 'late' as const, prefix: t('priority.overdue') };
  if (level !== 'calm') return { isLate, tone: 'accent' as const, prefix: t('priority.high') };
  return { isLate, tone: 'muted' as const, prefix: isDone ? t('occurrence.done') : undefined };
}

interface AgendaRowProps {
  item: TodayItem;
  timeZone: string;
  level?: HighlightLevel;
  /** Due items only (scheduling rule 26): something still ahead cannot be done yet. */
  onDone?: (() => void) | undefined;
  /** Today's items only: comes back at the picked moment (scheduling rules 20 and 26). */
  onPostpone?: ((when: When) => Promise<PostponeOutcome>) | undefined;
}

/**
 * One echo: when, what, then Done and Postpone. Highlighted levels also say why in words (rule
 * 10: never color alone), and overdue ones are wine. Tapping opens the note or person.
 */
export function AgendaRow({ item, timeZone, level = 'calm', onDone, onPostpone }: AgendaRowProps) {
  const { t, i18n } = useTranslation();
  const { colors, density, reduceMotion } = useTheme();
  const router = useRouter();
  const reveal = useRevealMotion();
  const isDone = item.status === 'done';
  // Done: the text is struck through, the row slides out, then the list closes the gap.
  const [isLeaving, setIsLeaving] = useState(false);
  const leave = useSharedValue(0);
  const leavingStyle = useAnimatedStyle(() => ({
    opacity: 1 - leave.get(),
    transform: [{ translateX: 48 * leave.get() }],
  }));
  const finish = () => {
    tapSuccess();
    if (!onDone) return;
    if (reduceMotion) {
      onDone();
      return;
    }
    setIsLeaving(true);
    leave.set(
      withTiming(1, { duration: 280 }, (finished) => {
        if (finished) scheduleOnRN(onDone);
      }),
    );
  };
  const isHidden = useIsNoteHidden(item.noteId);
  const parts = formatDateParts(item.startsAt, {
    locale: i18n.language,
    timeZone,
    withTime: !item.allDay,
  });
  const line = describeDateLine(item, level, t);
  const open = () => {
    if (item.noteId) router.push({ pathname: '/notes/[id]', params: { id: item.noteId } });
    else if (item.collectionId) {
      router.push({ pathname: '/people/[id]', params: { id: item.collectionId } });
    }
  };
  return (
    <Animated.View
      {...reveal}
      testID={`agenda-${level}`}
      style={[
        styles.row,
        { borderBottomColor: colors.border, paddingVertical: density === 'compact' ? 8 : 14 },
        level === 'now' && [styles.now, { backgroundColor: colors.surface }],
        level === 'attention' && [
          styles.attention,
          { borderLeftColor: line.isLate ? colors.late : colors.att },
        ],
        leavingStyle,
      ]}
    >
      <Pressable accessibilityRole="link" onPress={open} style={styles.text}>
        <DateLine parts={parts} tone={line.tone} prefix={line.prefix} />
        <Text
          variant={level === 'now' ? 'title' : 'body'}
          font="bodyStrong"
          numberOfLines={2}
          tone={isDone || isLeaving ? 'muted' : 'text'}
          style={isLeaving ? styles.struck : undefined}
        >
          {isHidden ? t('lock.lockedNote') : item.title}
        </Text>
      </Pressable>
      {isDone || !onDone ? null : (
        <View style={styles.actions}>
          <Button
            testID="agenda-done"
            label={t('occurrence.done')}
            variant="secondary"
            disabled={isLeaving}
            onPress={finish}
          />
          {onPostpone ? <PostponeControl testID="agenda-postpone" onPostpone={onPostpone} /> : null}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 10, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  // A neutral card: on a wine tint the wine text looked like a darker red (maintainer).
  now: { padding: 18, borderRadius: radius.card, borderBottomWidth: 0, marginBottom: 8 },
  attention: { borderLeftWidth: 3, paddingLeft: 12 },
  text: { gap: 4 },
  struck: { textDecorationLine: 'line-through' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
