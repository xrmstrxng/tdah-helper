import { notificationTypes, type NotificationType } from '@recto/contracts';
import { Text } from '@recto/ui';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import {
  useNotificationSettings,
  usePreferences,
} from '../../../shared/preferences/use-preferences';
import { ChoiceRow } from './choice-row';

/** Reminder offsets offered per type, in minutes before (reminders rule 2). */
const OFFSET_CHOICES: Record<NotificationType, readonly number[]> = {
  commitment: [10, 30, 60, 24 * 60],
  bill: [60, 24 * 60, 3 * 24 * 60],
  birthday: [0, 24 * 60, 7 * 24 * 60],
};
const TIME_OF_DAY_CHOICES = ['08:00', '09:00', '12:00', '19:00'] as const;
const QUIET_CHOICES = [
  { start: null, end: null },
  { start: '21:00', end: '07:00' },
  { start: '22:00', end: '07:00' },
  { start: '23:00', end: '08:00' },
] as const;

/**
 * Notifications per type (reminders rules 2, 5 and 8) and quiet hours (rule 9). Offsets apply
 * to events created from now on; existing ones keep theirs.
 */
export function NotificationSettingsSection() {
  const { t } = useTranslation();
  const notifications = useNotificationSettings();
  const { preferences, save } = usePreferences();
  const onOff = [
    { value: true, label: t('preferences.on') },
    { value: false, label: t('preferences.off') },
  ] as const;
  const offsetLabel = (minutes: number) => {
    if (minutes === 0) return t('notificationSettings.onTheDay');
    if (minutes % (24 * 60) === 0)
      return t('notificationSettings.daysBefore', { count: minutes / (24 * 60) });
    if (minutes % 60 === 0) return t('notificationSettings.hoursBefore', { count: minutes / 60 });
    return t('notificationSettings.minutesBefore', { count: minutes });
  };
  const quietValue = `${preferences.quiet_start ?? ''}-${preferences.quiet_end ?? ''}`;

  return (
    <View style={styles.section}>
      <Text variant="label" tone="muted" accessibilityRole="header">
        {t('notificationSettings.title')}
      </Text>
      <Text variant="caption" tone="muted">
        {t('notificationSettings.hint')}
      </Text>
      {notificationTypes.map((type) => {
        const settings = notifications.byType[type];
        const saveType = (change: Parameters<typeof notifications.save>[1]) =>
          void notifications.save(type, change);
        return (
          <View key={type} style={styles.type}>
            <Text variant="title">{t(`notificationSettings.type.${type}`)}</Text>
            <ChoiceRow
              label={t('notificationSettings.enabled')}
              testID={`notify-${type}-enabled`}
              value={settings.enabled}
              choices={onOff}
              onChange={(enabled) => {
                saveType({ enabled });
              }}
            />
            {settings.enabled ? (
              <>
                <ChoiceRow
                  label={t('notificationSettings.when')}
                  value={settings.default_offsets[0] ?? null}
                  choices={OFFSET_CHOICES[type].map((value) => ({
                    value,
                    label: offsetLabel(value),
                  }))}
                  onChange={(offset) => {
                    if (offset !== null) saveType({ default_offsets: [offset] });
                  }}
                />
                {type === 'birthday' ? (
                  <ChoiceRow
                    label={t('notificationSettings.timeOfDay')}
                    value={settings.time_of_day}
                    choices={TIME_OF_DAY_CHOICES.map((value) => ({ value, label: value }))}
                    onChange={(time_of_day) => {
                      saveType({ time_of_day });
                    }}
                  />
                ) : (
                  <ChoiceRow
                    label={t('notificationSettings.insistence')}
                    value={settings.insistence}
                    choices={[
                      { value: 'once', label: t('notificationSettings.once') },
                      { value: 'until_done', label: t('notificationSettings.untilDone') },
                    ]}
                    onChange={(insistence) => {
                      saveType({ insistence });
                    }}
                  />
                )}
              </>
            ) : null}
          </View>
        );
      })}
      <View style={styles.type}>
        <Text variant="title">{t('notificationSettings.quiet')}</Text>
        <ChoiceRow
          label={t('notificationSettings.quietWindow')}
          testID="quiet-hours"
          value={quietValue}
          choices={QUIET_CHOICES.map((choice) => ({
            value: `${choice.start ?? ''}-${choice.end ?? ''}`,
            label: choice.start
              ? t('notificationSettings.range', { start: choice.start, end: choice.end })
              : t('preferences.off'),
          }))}
          onChange={(value) => {
            const choice = QUIET_CHOICES.find((c) => `${c.start ?? ''}-${c.end ?? ''}` === value);
            if (choice) void save({ quiet_start: choice.start, quiet_end: choice.end });
          }}
        />
        {preferences.quiet_start ? (
          <ChoiceRow
            label={t('notificationSettings.quietImportant')}
            value={preferences.quiet_allows_important}
            choices={onOff}
            onChange={(quiet_allows_important) => void save({ quiet_allows_important })}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 18 },
  type: { gap: 12 },
});
