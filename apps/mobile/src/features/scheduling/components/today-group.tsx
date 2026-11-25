import type { HighlightBudget } from '@recto/core';
import { Text } from '@recto/ui';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { TodayItem } from '../hooks/use-today';
import type { HighlightLevel } from './agenda-row';

interface TodayGroupProps {
  budget: HighlightBudget<TodayItem>;
  doneToday: readonly TodayItem[];
  renderRow: (item: TodayItem, level: HighlightLevel) => ReactNode;
  /** "Today" on Recaps; Home says "Next recaps" (maintainer, 2026-11-25). */
  label?: string | undefined;
}

/**
 * Today and what slipped, through the highlight budget (priority rules 8, 9 and 12): one strong
 * item, up to three marked ones, "+N more" for the rest that would be marked, then calm rows
 * and what is already done.
 */
export function TodayGroup({ budget, doneToday, renderRow, label }: TodayGroupProps) {
  const { t } = useTranslation();
  const count =
    (budget.now ? 1 : 0) + budget.attention.length + budget.calm.length + doneToday.length;
  if (count === 0) return null;
  return (
    <View style={styles.group}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {`${label ?? t('today.today')} · ${String(count)}`}
      </Text>
      {budget.now ? renderRow(budget.now, 'now') : null}
      {budget.attention.map((item) => renderRow(item, 'attention'))}
      {budget.moreCount > 0 ? (
        <Text variant="caption" tone="muted" testID="agenda-more">
          {t('priority.more', { count: budget.moreCount })}
        </Text>
      ) : null}
      {budget.calm.map((item) => renderRow(item, 'calm'))}
      {doneToday.map((item) => renderRow(item, 'calm'))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 2 },
});
