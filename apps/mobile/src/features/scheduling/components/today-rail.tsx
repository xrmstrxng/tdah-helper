import { Text, useTheme } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useToday } from '../hooks/use-today';
import { AgendaRow } from './agenda-row';

/** The wide web right rail: what comes back today, with Done and Later (rule 26). */
export function TodayRail() {
  const { t } = useTranslation();
  const { colors, fonts } = useTheme();
  const today = useToday();
  const items = [...today.overdue, ...today.today].filter((item) => item.status === 'pending');
  return (
    <ScrollView
      style={[styles.rail, { backgroundColor: colors.surface }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.title}>
        <View style={[styles.dot, { backgroundColor: colors.now }]} />
        <Text variant="label" tone="muted" accessibilityRole="header">
          {t('today.comingBackTitle')}
        </Text>
      </View>
      <Text style={{ fontFamily: fonts.display, fontSize: 54, lineHeight: 56 }}>
        {String(items.length)}
      </Text>
      {items.map((item) => (
        <AgendaRow
          key={`${item.eventId}:${item.occursOn}`}
          item={item}
          timeZone={today.timeZone}
          onDone={() => void today.markDone(item)}
          onPostpone={(when) => today.postpone(item, when)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rail: { width: 300, flexGrow: 0 },
  content: { padding: 24, gap: 8 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 3.5 },
});
