import { Button, Text } from '@echodump/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { formatWhen } from '../format-when';
import { useCurrentOccurrence } from '../hooks/use-current-occurrence';
import type { EventRow } from '../queries';

/** The occurrence that needs attention, with Done, Snooze 1 day and, when repeating, Skip. */
export function OccurrenceActions({ event }: { event: EventRow }) {
  const { t, i18n } = useTranslation();
  const timeZone = useUserTimeZone();
  const occurrence = useCurrentOccurrence(event);
  const { current } = occurrence;
  if (!current) {
    return (
      <Text tone="muted" variant="caption">
        {t('occurrence.allDone')}
      </Text>
    );
  }
  const when = formatWhen(
    { startsAt: current.startsAt, allDay: event.all_day === 1 },
    i18n.language,
    timeZone,
  );
  return (
    <View style={styles.section}>
      <Text variant="caption" font="bodyStrong">
        {occurrence.isOverdue ? t('occurrence.overdue', { when }) : t('occurrence.next', { when })}
      </Text>
      <View style={styles.row}>
        <Button
          testID="occurrence-done"
          label={t('occurrence.done')}
          onPress={() => void occurrence.markDone()}
        />
        <Button
          label={t('occurrence.snooze')}
          variant="secondary"
          onPress={() => void occurrence.snooze()}
        />
        {occurrence.isRepeating ? (
          <Button
            testID="occurrence-skip"
            label={t('occurrence.skip')}
            variant="quiet"
            onPress={() => void occurrence.skip()}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
});
