import {
  notificationSettingsRowSchema,
  userPreferencesRowSchema,
  type NotificationSettingsRow,
  type NotificationType,
  type UserPreferencesRow,
} from '@recto/contracts';
import { ALL_DAY_REMINDER_HOUR, DEFAULT_REMINDER_OFFSETS, NAG_EVERY_MINUTES } from '@recto/core';

// Preferences rules 1 and 2: a missing row means every default, so values are always read
// through these functions instead of from the row directly.

type SyncedColumns = 'created_at' | 'updated_at' | 'deleted_at';
export type Preferences = Omit<UserPreferencesRow, SyncedColumns>;
export type NotificationSettings = Omit<NotificationSettingsRow, SyncedColumns>;

/** A placeholder for the timestamps the schema requires; never stored. */
const STAMPS = { created_at: '1970-01-01T00:00:00.000Z', updated_at: '1970-01-01T00:00:00.000Z' };

export const PREFERENCES_SQL = `
  SELECT * FROM user_preferences WHERE deleted_at IS NULL ORDER BY created_at LIMIT 1`;

export const NOTIFICATION_SETTINGS_SQL = `
  SELECT * FROM notification_settings WHERE deleted_at IS NULL`;

function stripSynced<T extends Record<SyncedColumns, unknown>>(row: T): Omit<T, SyncedColumns> {
  const { created_at: _created, updated_at: _updated, deleted_at: _deleted, ...values } = row;
  return values;
}

/** The stored preferences, or the defaults; an unreadable row falls back to defaults too. */
export function readPreferences(row: Record<string, unknown> | undefined): Preferences {
  const parsed = userPreferencesRowSchema.safeParse({ ...STAMPS, ...row });
  return stripSynced(parsed.success ? parsed.data : userPreferencesRowSchema.parse(STAMPS));
}

/** The type's stored settings, or its defaults (reminders rules 19 to 21). */
export function readNotificationSettings(
  type: NotificationType,
  row: Record<string, unknown> | undefined,
): NotificationSettings {
  const defaults = {
    ...STAMPS,
    type,
    default_offsets: [...DEFAULT_REMINDER_OFFSETS[type]],
    repeat_every_minutes: NAG_EVERY_MINUTES,
    time_of_day: `${String(ALL_DAY_REMINDER_HOUR).padStart(2, '0')}:00`,
  };
  const parsed = notificationSettingsRowSchema.safeParse({ ...defaults, ...row, type });
  return stripSynced(parsed.success ? parsed.data : notificationSettingsRowSchema.parse(defaults));
}
