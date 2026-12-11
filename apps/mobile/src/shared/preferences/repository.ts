import {
  notificationSettingsRowSchema,
  userPreferencesRowSchema,
  type NotificationType,
} from '@recto/contracts';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { generateId } from '../ids/generate-id';
import {
  readNotificationSettings,
  readPreferences,
  type NotificationSettings,
  type Preferences,
} from './preferences';

const bit = (value: boolean) => (value ? 1 : 0);

/**
 * Changes some preferences, reusing the user's one row or creating it (preferences rule 1).
 * Values are checked with the same schema the API uses.
 */
export async function savePreferences(
  db: CommonPowerSyncDatabase,
  change: Partial<Preferences>,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    const existing = await tx.getOptional<Record<string, unknown> & { id: string }>(
      'SELECT * FROM user_preferences WHERE deleted_at IS NULL ORDER BY created_at LIMIT 1',
    );
    const next = userPreferencesRowSchema.parse({
      ...readPreferences(existing ?? undefined),
      ...change,
      created_at: at,
      updated_at: at,
    });
    const values = [
      next.appearance,
      next.text_size,
      next.density,
      bit(next.reduce_motion),
      bit(next.high_contrast),
      bit(next.readable_font),
      bit(next.home_summary),
      bit(next.hard_day_mode),
      next.resurfacing_daily_limit,
      bit(next.auto_escalate),
      next.auto_archive_days,
      next.quiet_start,
      next.quiet_end,
      bit(next.quiet_allows_important),
      next.locale,
    ];
    if (existing) {
      await tx.execute(
        `UPDATE user_preferences SET appearance = ?, text_size = ?, density = ?,
           reduce_motion = ?, high_contrast = ?, readable_font = ?, home_summary = ?, hard_day_mode = ?, resurfacing_daily_limit = ?, auto_escalate = ?, auto_archive_days = ?,
           quiet_start = ?, quiet_end = ?, quiet_allows_important = ?, locale = ?,
           updated_at = ?
         WHERE id = ?`,
        [...values, at, existing.id],
      );
      return;
    }
    await tx.execute(
      `INSERT INTO user_preferences (appearance, text_size, density, reduce_motion,
         high_contrast, readable_font, home_summary, hard_day_mode, resurfacing_daily_limit, auto_escalate, auto_archive_days, quiet_start, quiet_end,
         quiet_allows_important, locale, created_at, updated_at, id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...values, at, at, generateId()],
    );
  });
}

/** Changes one notification type's settings, reusing its row (preferences rule 2). */
export async function saveNotificationSettings(
  db: CommonPowerSyncDatabase,
  type: NotificationType,
  change: Partial<Omit<NotificationSettings, 'type'>>,
  now: Date,
): Promise<void> {
  const at = now.toISOString();
  await db.writeTransaction(async (tx) => {
    const existing = await tx.getOptional<Record<string, unknown> & { id: string }>(
      'SELECT * FROM notification_settings WHERE type = ? AND deleted_at IS NULL LIMIT 1',
      [type],
    );
    const next = notificationSettingsRowSchema.parse({
      ...readNotificationSettings(type, existing ?? undefined),
      ...change,
      type,
      created_at: at,
      updated_at: at,
    });
    const values = [
      bit(next.enabled),
      JSON.stringify(next.default_offsets),
      next.insistence,
      next.repeat_every_minutes,
      next.tone,
      next.time_of_day,
    ];
    if (existing) {
      await tx.execute(
        `UPDATE notification_settings SET enabled = ?, default_offsets = ?, insistence = ?,
           repeat_every_minutes = ?, tone = ?, time_of_day = ?, updated_at = ?
         WHERE id = ?`,
        [...values, at, existing.id],
      );
      return;
    }
    await tx.execute(
      `INSERT INTO notification_settings (enabled, default_offsets, insistence,
         repeat_every_minutes, tone, time_of_day, type, created_at, updated_at, id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [...values, type, at, at, generateId()],
    );
  });
}
