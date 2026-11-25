import { Button, Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { formatWhen } from '../format-when';
import { useCurrentOccurrence } from '../hooks/use-current-occurrence';
import type { EventRow } from '../queries';
import { PostponeControl } from './postpone-control';

/**
 * The occurrence that needs attention. Done, Postpone and, when repeating, Skip show only
 * once it is due today or overdue (scheduling rule 27): a future one just shows its date.
 */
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
      <Text variant="caption" font="bodyStrong" tone={occurrence.isOverdue ? 'late' : 'text'}>
        {occurrence.isOverdue ? t('occurrence.overdue', { when }) : t('occurrence.next', { when })}
      </Text>
      {occurrence.isDue ? (
        <View style={styles.row}>
          <Button
            testID="occurrence-done"
            label={t('occurrence.done')}
            variant="secondary"
            onPress={() => void occurrence.markDone()}
          />
          <PostponeControl testID="occurrence-postpone" onPostpone={occurrence.postpone} />
          {occurrence.isRepeating ? (
            <Button
              testID="occurrence-skip"
              label={t('occurrence.skip')}
              variant="quiet"
              onPress={() => void occurrence.skip()}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
});
