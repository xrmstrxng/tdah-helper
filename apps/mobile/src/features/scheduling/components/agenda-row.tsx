import { Button, Text, useTheme } from '@recto/ui';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatWhen } from '../format-when';
import type { TodayItem } from '../hooks/use-today';

interface AgendaRowProps {
  item: TodayItem;
  timeZone: string;
  onDone: () => void;
  /** Today's items only: brings it back tomorrow (scheduling rules 20 and 26). */
  onLater?: (() => void) | undefined;
}

/** One echo: when, what, then Done and Later. Tapping opens the note or person. */
export function AgendaRow({ item, timeZone, onDone, onLater }: AgendaRowProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();
  const isDone = item.status === 'done';
  const when = formatWhen(item, i18n.language, timeZone);
  const open = () => {
    if (item.noteId) router.push({ pathname: '/notes/[id]', params: { id: item.noteId } });
    else if (item.collectionId) {
      router.push({ pathname: '/people/[id]', params: { id: item.collectionId } });
    }
  };
  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Pressable accessibilityRole="link" onPress={open} style={styles.text}>
        <Text variant="label" tone="muted" font="mono">
          {isDone ? t('today.doneAt', { when }) : when}
        </Text>
        <Text font="bodyStrong" numberOfLines={2} tone={isDone ? 'muted' : 'text'}>
          {item.title}
        </Text>
      </Pressable>
      {isDone ? null : (
        <View style={styles.actions}>
          <Button testID="agenda-done" label={t('occurrence.done')} onPress={onDone} />
          {onLater ? (
            <Button
              testID="agenda-later"
              label={t('echo.later')}
              variant="secondary"
              onPress={onLater}
            />
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 10, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  text: { gap: 4 },
  actions: { flexDirection: 'row', gap: 8 },
});
