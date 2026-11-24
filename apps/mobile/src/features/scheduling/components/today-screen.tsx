import { Text, useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useToday, type TodayItem } from '../hooks/use-today';
import { AgendaRow, type HighlightLevel } from './agenda-row';
import { CountdownCard } from './countdown-card';
import { EchoGroup } from './echo-group';
import { TodayGroup } from './today-group';

interface TodayScreenProps {
  /** The search box under the title, composed by the route. */
  search?: ReactNode;
  /** While searching: the matching notes, shown instead of the recaps. */
  results?: ReactNode;
}

/** Recaps: what comes back today, what slipped, and what comes back later (rule 26). */
export function TodayScreen({ search, results }: TodayScreenProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const tabBarInset = useTabBarInset();
  const today = useToday();
  const key = (item: TodayItem) => `${item.eventId}:${item.occursOn}`;
  const todayRow = (item: TodayItem, level: HighlightLevel) => (
    <AgendaRow
      key={key(item)}
      item={item}
      level={level}
      timeZone={today.timeZone}
      onDone={() => void today.markDone(item)}
      onPostpone={(when) => today.postpone(item, when)}
    />
  );
  // Still ahead: just the date and the note, no actions (scheduling rule 26).
  const aheadRow = (item: TodayItem) => (
    <AgendaRow key={key(item)} item={item} timeZone={today.timeZone} />
  );
  const todayItems = [...today.overdue, ...today.today];
  const isEmpty = todayItems.length + today.scheduled.length + today.later.length === 0;

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: 32 + tabBarInset }]}
      keyboardShouldPersistTaps="handled"
    >
      <SyncStatus />
      <View style={styles.heading}>
        <Text variant="display" accessibilityRole="header">
          {t('today.title')}
        </Text>
        <Text tone="muted">{t('today.subtitle')}</Text>
      </View>
      {search}
      {results ?? (
        <>
          {today.next ? <CountdownCard item={today.next} now={today.now} /> : null}
          {isEmpty && !today.isLoading ? <Text tone="muted">{t('today.empty')}</Text> : null}
          <TodayGroup budget={today.budget} doneToday={today.doneToday} renderRow={todayRow} />
          <EchoGroup label={t('today.scheduled')} items={today.scheduled} renderRow={aheadRow} />
          <EchoGroup label={t('today.later')} items={today.later} renderRow={aheadRow} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 24,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  heading: { gap: 6 },
});
