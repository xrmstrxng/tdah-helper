import { Button, Text, radius, useTheme } from '@echodump/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatWhen } from '../format-when';
import type { TodayItem } from '../hooks/use-today';

interface AgendaRowProps {
  item: TodayItem;
  timeZone: string;
  onDone: () => void;
  onSnooze: () => void;
}

/** One occurrence: what, when, and Done or Snooze 1 day. Tapping opens the note or person. */
export function AgendaRow({ item, timeZone, onDone, onSnooze }: AgendaRowProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const isDone = item.status === 'done';
  const open = () => {
    if (item.noteId) router.push({ pathname: '/notes/[id]', params: { id: item.noteId } });
    else if (item.collectionId) {
      router.push({ pathname: '/people/[id]', params: { id: item.collectionId } });
    }
  };
  return (
    <View style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable accessibilityRole="link" onPress={open} style={styles.text}>
        <Text font="bodyStrong" numberOfLines={1} tone={isDone ? 'muted' : 'text'}>
          {item.title}
        </Text>
        <Text variant="caption" tone="muted">
          {isDone
            ? t('today.doneAt', { when: formatWhen(item, i18n.language, timeZone) })
            : formatWhen(item, i18n.language, timeZone)}
        </Text>
      </Pressable>
      {isDone ? null : (
        <View style={styles.actions}>
          <Button
            testID="agenda-done"
            label={t('occurrence.done')}
            variant="quiet"
            onPress={onDone}
          />
          <Button label={t('today.snoozeShort')} variant="quiet" onPress={onSnooze} />
        </View>
      )}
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
  actions: { flexDirection: 'row', gap: 16 },
});
