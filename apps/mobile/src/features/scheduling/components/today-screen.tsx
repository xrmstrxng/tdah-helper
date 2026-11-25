import { Text, useTheme } from '@recto/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';
import { useTabBarInset } from '../../../shared/navigation/tab-bar-inset';
import { SyncStatus } from '../../../shared/sync/sync-status';
import { useToday, type TodayItem } from '../hooks/use-today';
import { AgendaRow, type HighlightLevel } from './agenda-row';
import { CountdownCard } from './countdown-card';
import { EchoGroup } from './echo-group';
import { TodayGroup } from './today-group';

interface TodayScreenProps {
  /** The title, composed by the route. */
  heading?: ReactNode;
  /** The search box and its filters under the title, composed by the route. */
  search?: ReactNode;
  /** While searching: the matching notes, shown instead of the recaps. */
  results?: ReactNode;
  /** After the agenda: the recent notes, composed by the route (ADR 0039). */
  footer?: ReactNode;
}

/**
 * Recaps, all of them (rule 26): what comes back today, what slipped, and what comes back
 * later. Home shows only today's share (`DueToday`).
 */
export function TodayScreen({ heading, search, results, footer }: TodayScreenProps) {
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
      testID="recaps-screen"
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.content, { paddingBottom: 32 + tabBarInset }]}
      keyboardShouldPersistTaps="handled"
    >
      <SyncStatus />
      {heading}
      {search}
      {results ?? (
        <>
          {today.next ? <CountdownCard item={today.next} now={today.now} /> : null}
          {isEmpty && !today.isLoading ? <Text tone="muted">{t('today.empty')}</Text> : null}
          <TodayGroup budget={today.budget} doneToday={today.doneToday} renderRow={todayRow} />
          <EchoGroup label={t('today.scheduled')} items={today.scheduled} renderRow={aheadRow} />
          <EchoGroup label={t('today.later')} items={today.later} renderRow={aheadRow} />
          {footer}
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
});
