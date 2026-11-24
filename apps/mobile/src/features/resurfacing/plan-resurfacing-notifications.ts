import { parseTimeOfDay, planResurfacing, type QuietHours } from '@recto/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import type { TFunction } from 'i18next';
import type { LocalNotification } from '../../shared/notifications/notification-adapter-types';
import {
  NOTIFICATION_SETTINGS_SQL,
  PREFERENCES_SQL,
  readNotificationSettings,
  readPreferences,
} from '../../shared/preferences/preferences';
import { RESURFACING_POOL_SQL, type ResurfacingNoteRow } from './queries';

/** A note's heading: its title, else its first line. */
export function getNoteHeading(note: ResurfacingNoteRow, t: TFunction): string {
  const title = note.title?.trim();
  if (title) return title;
  return note.content?.trim().split('\n')[0]?.trim() || t('notifications.untitled');
}

/**
 * The "remember this?" notifications to schedule (reminders rules 10, 16 and 17), from the
 * resurfacing pool, the type's settings and the daily limit preference.
 */
export async function planResurfacingNotifications(
  db: CommonPowerSyncDatabase,
  context: { t: TFunction; timeZone: string; now: Date; quietHours: QuietHours | undefined },
): Promise<LocalNotification[]> {
  const preferences = readPreferences(
    (await db.getOptional<Record<string, unknown>>(PREFERENCES_SQL)) ?? undefined,
  );
  const rows = await db.getAll<Record<string, unknown>>(NOTIFICATION_SETTINGS_SQL);
  const settings = readNotificationSettings(
    'resurfacing',
    rows.find((row) => row.type === 'resurfacing'),
  );
  if (!settings.enabled || preferences.resurfacing_daily_limit === 0) return [];
  const pool = await db.getAll<ResurfacingNoteRow>(RESURFACING_POOL_SQL);
  const byId = new Map(pool.map((note) => [note.id, note]));
  return planResurfacing(pool, {
    now: context.now,
    timeZone: context.timeZone,
    dailyLimit: preferences.resurfacing_daily_limit,
    timeOfDay: parseTimeOfDay(settings.time_of_day) ?? { hour: 9, minute: 0 },
    quietHours: context.quietHours,
  }).map((item) => {
    const note = byId.get(item.noteId);
    return {
      id: item.key,
      title: context.t('notifications.rememberThis'),
      body: note ? getNoteHeading(note, context.t) : '',
      fireAt: item.fireAt,
      category: 'resurfacing' as const,
      data: {
        eventId: '',
        noteId: item.noteId,
        collectionId: null,
        occursOn: item.localDate,
        isRepeating: false,
      },
    };
  });
}
