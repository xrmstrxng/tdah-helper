import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useToday, type TodayItem } from '../hooks/use-today';
import { AgendaRow, type HighlightLevel } from './agenda-row';
import { CountdownCard } from './countdown-card';
import { TodayGroup } from './today-group';

/**
 * Home's share of the agenda (ADR 0040): the countdown to the next commitment (rule 16), then
 * only what slipped and what is due today, with Done and Postpone. Everything else is found
 * on Recaps, ordered by date.
 */
export function DueToday() {
  const { t } = useTranslation();
  const today = useToday();
  const count = today.overdue.length + today.today.length;
  const row = (item: TodayItem, level: HighlightLevel) => (
    <AgendaRow
      key={`${item.eventId}:${item.occursOn}`}
      item={item}
      level={level}
      timeZone={today.timeZone}
      onDone={() => void today.markDone(item)}
      onPostpone={(when) => today.postpone(item, when)}
    />
  );
  return (
    <View style={styles.section}>
      {today.next ? <CountdownCard item={today.next} now={today.now} /> : null}
      {count === 0 ? (
        today.isLoading ? null : (
          <Text tone="muted" testID="due-today-empty">
            {t('today.emptyToday')}
          </Text>
        )
      ) : (
        <TodayGroup
          label={t('today.nextRecaps')}
          budget={today.budget}
          doneToday={today.doneToday}
          renderRow={row}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 18 },
});
