import { Chip, Text, TextField } from '@recto/ui';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { REMINDER_CHOICES, TRAVEL_CHOICES, useEventReminders } from '../hooks/use-event-reminders';
import type { EventRow } from '../queries';

const OFFSET_LABELS = {
  0: 'reminders.offset.0',
  10: 'reminders.offset.10',
  30: 'reminders.offset.30',
  60: 'reminders.offset.60',
  1440: 'reminders.offset.1440',
} as const satisfies Record<(typeof REMINDER_CHOICES)[number], string>;

/** Where, how long to get there, when to be reminded, and whether to insist. */
export function RemindersSection({ event }: { event: EventRow }) {
  const { t } = useTranslation();
  const reminders = useEventReminders(event);
  const [location, setLocation] = useState(event.location ?? '');
  const { travelMinutes } = reminders.travel;
  const saveTravel = (minutes: number | null) =>
    void reminders.setTravel({ location, travelMinutes: minutes });

  return (
    <View style={styles.section}>
      <TextField
        label={t('reminders.location')}
        value={location}
        onChangeText={setLocation}
        onBlur={() => {
          saveTravel(travelMinutes);
        }}
      />
      <Text variant="label" tone="muted" accessibilityRole="header">
        {travelMinutes ? t('reminders.remindBeforeLeaving') : t('reminders.remind')}
      </Text>
      <View style={styles.row}>
        {REMINDER_CHOICES.map((offset) => (
          <Chip
            key={offset}
            testID={`reminder-${String(offset)}`}
            label={t(OFFSET_LABELS[offset])}
            selected={reminders.offsets.includes(offset)}
            onPress={() => void reminders.toggleOffset(offset)}
          />
        ))}
      </View>
      <Chip
        label={t('reminders.nag')}
        selected={reminders.isNagging}
        onPress={() => void reminders.toggleNag()}
      />
      {/* Under the reminders: travel time moves them earlier (reminders rule 4). */}
      <Text variant="label" tone="muted" accessibilityRole="header" style={styles.group}>
        {t('reminders.travel')}
      </Text>
      <View style={styles.row}>
        <Chip
          label={t('reminders.noTravel')}
          selected={travelMinutes === null}
          onPress={() => {
            saveTravel(null);
          }}
        />
        {TRAVEL_CHOICES.map((minutes) => (
          <Chip
            key={minutes}
            label={t('reminders.minutes', { count: minutes })}
            selected={travelMinutes === minutes}
            onPress={() => {
              saveTravel(minutes);
            }}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  group: { marginTop: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
