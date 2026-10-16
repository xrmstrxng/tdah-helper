import { Text, useTheme } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useToday, type TodayItem } from '../hooks/use-today';
import { AgendaRow } from './agenda-row';
import { CountdownCard } from './countdown-card';

/** What needs doing today, what slipped from earlier days, and how long until the next one. */
export function TodayScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const today = useToday();
  const rows = (items: readonly TodayItem[]) =>
    items.map((item) => (
      <AgendaRow
        key={`${item.eventId}:${item.occursOn}`}
        item={item}
        timeZone={today.timeZone}
        onDone={() => void today.markDone(item)}
        onSnooze={() => void today.snooze(item)}
      />
    ));

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={styles.content}>
      <SyncStatus />
      {today.next ? <CountdownCard item={today.next} now={today.now} /> : null}
      {today.overdue.length > 0 ? (
        <View style={styles.section}>
          <Text font="bodyStrong">{t('today.overdue')}</Text>
          {rows(today.overdue)}
        </View>
      ) : null}
      <View style={styles.section}>
        <Text font="bodyStrong">{t('today.title')}</Text>
        {today.today.length === 0 && !today.isLoading ? (
          <Text tone="muted">{t('today.empty')}</Text>
        ) : null}
        {rows(today.today)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 20, maxWidth: 640, width: '100%', alignSelf: 'center' },
  section: { gap: 10 },
});
