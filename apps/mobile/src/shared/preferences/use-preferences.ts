import { notificationTypes, type NotificationType } from '@recto/contracts';
import { usePowerSync, useQuery } from '@powersync/react';
import {
  NOTIFICATION_SETTINGS_SQL,
  PREFERENCES_SQL,
  readNotificationSettings,
  readPreferences,
  type NotificationSettings,
  type Preferences,
} from './preferences';
import { saveNotificationSettings, savePreferences } from './repository';

/** The user's preferences with defaults filled in, live, and a way to change them. */
export function usePreferences() {
  const db = usePowerSync();
  const rows = useQuery<Record<string, unknown>>(PREFERENCES_SQL);
  return {
    isLoading: rows.isLoading,
    preferences: readPreferences(rows.data[0]),
    save: (change: Partial<Preferences>) => savePreferences(db, change, new Date()),
  };
}

/** Every notification type's settings with defaults filled in, live. */
export function useNotificationSettings() {
  const db = usePowerSync();
  const rows = useQuery<Record<string, unknown>>(NOTIFICATION_SETTINGS_SQL);
  const byType = Object.fromEntries(
    notificationTypes.map((type) => [
      type,
      readNotificationSettings(
        type,
        rows.data.find((row) => row.type === type),
      ),
    ]),
  ) as Record<NotificationType, NotificationSettings>;
  return {
    isLoading: rows.isLoading,
    byType,
    save: (type: NotificationType, change: Partial<Omit<NotificationSettings, 'type'>>) =>
      saveNotificationSettings(db, type, change, new Date()),
  };
}
