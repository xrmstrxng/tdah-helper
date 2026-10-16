import { calculateCountdown } from '@echodump/core';
import { Text, radius, useTheme } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { TodayItem } from '../hooks/use-today';

/** The next commitment, counting down to the time to leave (scheduling rule 16). */
export function CountdownCard({ item, now }: { item: TodayItem; now: Date }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { hours, minutes } = calculateCountdown(item.leaveAt, now);
  const hasTravel = item.leaveAt.getTime() !== item.startsAt.getTime();
  const remaining =
    hours > 0 ? t('today.inHours', { hours, minutes }) : t('today.inMinutes', { count: minutes });
  return (
    <View
      testID="countdown"
      accessibilityLiveRegion="polite"
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <Text variant="caption" tone="muted">
        {hasTravel ? t('today.leaveIn') : t('today.nextIn')}
      </Text>
      <Text variant="title" font="title">
        {remaining}
      </Text>
      <Text numberOfLines={1}>{item.title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 4, padding: 16, borderRadius: radius.card, borderWidth: 1 },
});
