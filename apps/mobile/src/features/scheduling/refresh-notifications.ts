import { calculateSnoozedUntil, planNotifications } from '@recto/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { notificationAdapter } from '../../shared/notifications/notification-adapter';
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
  const plan = planNotifications(toSchedulableEvents(events, reminders, records), {
    now: new Date(),
    timeZone: context.timeZone,
    ...(await loadNotificationPlanSettings(db)),
  });
  // Ask only once there is something to remind about.
  if (plan.length > 0 && !(await notificationAdapter.requestPermission())) return;
  const byId = new Map(events.map((row) => [row.id, row]));
  await notificationAdapter.replaceScheduled(
    plan.map((item) => {
      const row = byId.get(item.eventId);
      return {
        id: item.key,
        ...buildNotificationText(item, row, context),
        fireAt: item.fireAt,
        data: {
          eventId: item.eventId,
          noteId: item.noteId,
          collectionId: item.collectionId,
          occursOn: item.occursOn,
          isRepeating: row?.rrule != null,
        },
      };
    }),
  );
}

/** Done and Snooze from the notification write locally and sync later (reminders rule 7). */
export async function applyNotificationAction(
  db: CommonPowerSyncDatabase,
  { action, data }: NotificationResponse,
): Promise<void> {
  const target = { ...data };
  if (action === 'done') await markOccurrenceDone(db, target, new Date());
  if (action === 'snooze') {
    await snoozeOccurrence(db, target, calculateSnoozedUntil(new Date()), new Date());
  }
}
