import {
  calculateSnoozedUntil,
  IOS_PENDING_LIMIT,
  PENDING_SAFETY_MARGIN,
  planNotifications,
} from '@recto/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { notificationAdapter } from '../../shared/notifications/notification-adapter';
import type { LocalNotification } from '../../shared/notifications/notification-adapter-types';
import { planResurfacingNotifications } from '../../shared/resurfacing/plan-resurfacing-notifications';
import { loadNotificationPlanSettings } from '../../shared/preferences/plan-options';
import type { NotificationResponse } from '../../shared/notifications/notification-adapter-types';
import { buildNotificationText, type TextContext } from './notification-texts';
import { markOccurrenceDone, snoozeOccurrence } from './occurrence-repository';
import {
  LIVE_OCCURRENCE_RECORDS_SQL,
  LIVE_REMINDERS_SQL,
  SCHEDULABLE_EVENTS_SQL,
  type EventOccurrenceRow,
  type ReminderOffsetRow,
  type SchedulableEventRow,
} from './queries';
import { toSchedulableEvents } from './schedulable-events';

/**
 * Recomputes the rolling window of local notifications from the local database (reminders
 * rules 12 to 14). Runs when the app opens and when it goes to the background.
 */
export async function refreshNotifications(db: CommonPowerSyncDatabase, context: TextContext) {
  const events = await db.getAll<SchedulableEventRow>(SCHEDULABLE_EVENTS_SQL);
  const reminders = await db.getAll<ReminderOffsetRow>(LIVE_REMINDERS_SQL);
  const records = await db.getAll<EventOccurrenceRow>(LIVE_OCCURRENCE_RECORDS_SQL);
  const now = new Date();
  const planSettings = await loadNotificationPlanSettings(db);
  const plan = planNotifications(toSchedulableEvents(events, reminders, records), {
    now,
    timeZone: context.timeZone,
    ...planSettings,
  });
  const byId = new Map(events.map((row) => [row.id, row]));
  const occurrences: LocalNotification[] = plan.map((item) => {
    const row = byId.get(item.eventId);
    return {
      id: item.key,
      ...buildNotificationText(item, row, context),
      fireAt: item.fireAt,
      category: 'occurrence',
      data: {
        eventId: item.eventId,
        noteId: item.noteId,
        collectionId: item.collectionId,
        occursOn: item.occursOn,
        isRepeating: row?.rrule != null,
      },
    };
  });
  const resurfacing = await planResurfacingNotifications(db, {
    t: context.t,
    timeZone: context.timeZone,
    now,
    quietHours: planSettings.quietHours,
  });
  // Both kinds share the iOS limit (rule 13): the soonest win.
  const all = [...occurrences, ...resurfacing]
    .sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime())
    .slice(0, IOS_PENDING_LIMIT - PENDING_SAFETY_MARGIN);
  // Ask only once there is something to remind about.
  if (all.length > 0 && !(await notificationAdapter.requestPermission())) return;
  await notificationAdapter.replaceScheduled(all);
}

/** Done and Snooze from the notification write locally and sync later (reminders rule 7). */
export async function applyNotificationAction(
  db: CommonPowerSyncDatabase,
  { action, data }: NotificationResponse,
  timeZone: string,
): Promise<void> {
  // A "remember this?" notification has no occurrence: it only opens the note.
  if (data.eventId === '') return;
  const target = { ...data };
  if (action === 'done') await markOccurrenceDone(db, target, new Date());
  if (action === 'snooze') {
    const event = await db.getOptional<{ starts_at: string; all_day: number }>(
      'SELECT starts_at, all_day FROM events WHERE id = ?',
      [data.eventId],
    );
    if (!event) return;
    const snoozedUntil = calculateSnoozedUntil({
      now: new Date(),
      startsAt: new Date(event.starts_at),
      allDay: event.all_day === 1,
      timeZone,
    });
    await snoozeOccurrence(db, target, snoozedUntil, new Date());
  }
}
