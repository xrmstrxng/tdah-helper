import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { useToday, type TodayItem } from '../hooks/use-today';
import { AgendaRow, type HighlightLevel } from './agenda-row';
import { TodayGroup } from './today-group';

/**
 * Home's share of the agenda (ADR 0039): only what slipped and what is due today, with Done
 * and Postpone. Everything coming back later lives on the Recaps tab.
 */
export function DueToday() {
  const { t } = useTranslation();
  const today = useToday();
  const count = today.overdue.length + today.today.length;
  if (count === 0) {
    return today.isLoading ? null : (
      <Text tone="muted" testID="due-today-empty">
        {t('today.emptyToday')}
      </Text>
    );
  }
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
    <TodayGroup
      label={t('today.nextRecaps')}
      budget={today.budget}
      doneToday={today.doneToday}
      renderRow={row}
    />
  );
}
