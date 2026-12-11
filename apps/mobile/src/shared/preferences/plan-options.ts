import { notificationTypes, type NotificationType } from '@recto/contracts';
import {
  ALL_DAY_REMINDER_HOUR,
  parseTimeOfDay,
  type NotificationTypeSettings,
  type QuietHours,
} from '@recto/core';
import type { LockContext } from '@powersync/common';
import {
  NOTIFICATION_SETTINGS_SQL,
  PREFERENCES_SQL,
  readNotificationSettings,
  readPreferences,
} from './preferences';

type Reader = Pick<LockContext, 'getAll' | 'getOptional'>;

export interface NotificationPlanSettings {
  settings: Record<NotificationType, NotificationTypeSettings>;
  quietHours: QuietHours | undefined;
}

/** The user's notification settings and quiet hours, in the shape `planNotifications` takes. */
export async function loadNotificationPlanSettings(db: Reader): Promise<NotificationPlanSettings> {
  const preferences = readPreferences(
    (await db.getOptional<Record<string, unknown>>(PREFERENCES_SQL)) ?? undefined,
  );
  const rows = await db.getAll<Record<string, unknown>>(NOTIFICATION_SETTINGS_SQL);
  const settings = Object.fromEntries(
    notificationTypes.map((type) => {
      const values = readNotificationSettings(
        type,
        rows.find((row) => row.type === type),
      );
      return [
        type,
        {
          enabled: values.enabled,
          untilDone: values.insistence === 'until_done',
          repeatEveryMinutes: values.repeat_every_minutes,
          allDayAt: parseTimeOfDay(values.time_of_day) ?? {
            hour: ALL_DAY_REMINDER_HOUR,
            minute: 0,
          },
        },
      ];
    }),
  ) as Record<NotificationType, NotificationTypeSettings>;
  const start = parseTimeOfDay(preferences.quiet_start);
  const end = parseTimeOfDay(preferences.quiet_end);
  return {
    settings,
    quietHours:
      start && end
        ? { start, end, allowsImportant: preferences.quiet_allows_important }
        : undefined,
  };
}

/** The offsets a new event of this type starts with (reminders rule 2). */
export async function loadDefaultOffsets(db: Reader, type: NotificationType): Promise<number[]> {
  const rows = await db.getAll<Record<string, unknown>>(NOTIFICATION_SETTINGS_SQL);
  return readNotificationSettings(
    type,
    rows.find((row) => row.type === type),
  ).default_offsets;
}
