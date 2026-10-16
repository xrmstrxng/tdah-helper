import type { PlannedNotification } from '@echodump/core';
import type { TFunction } from 'i18next';
import type { SchedulableEventRow } from './queries';

export interface TextContext {
  t: TFunction;
  locale: string;
  timeZone: string;
}

/** What a commitment is called: the person on a birthday, else the note title or first line. */
export function getEventTitle(row: SchedulableEventRow | undefined, t: TFunction): string {
  if (row?.person_name) return row.person_name;
  const title = row?.note_title?.trim();
  if (title) return title;
  const firstLine = row?.note_content?.trim().split('\n')[0]?.trim();
  return firstLine || t('notifications.untitled');
}

/** Notification texts are built on the device, in the app's language (reminders rule 15). */
export function buildNotificationText(
  item: PlannedNotification,
  row: SchedulableEventRow | undefined,
  { t, locale, timeZone }: TextContext,
): { title: string; body: string } {
  const title = getEventTitle(row, t);
  if (item.type === 'birthday') return { title, body: t('notifications.birthday') };
  const time = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  }).format(item.startsAt);
  const isAllDay = row?.all_day === 1;
  if (item.reason === 'nag') return { title, body: t('notifications.stillOpen') };
  if (item.reason === 'snooze') return { title, body: t('notifications.backFromSnooze') };
  if (row?.travel_minutes) return { title, body: t('notifications.leave', { time }) };
  return { title, body: isAllDay ? t('notifications.today') : t('notifications.at', { time }) };
}
