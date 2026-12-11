import { ALL_DAY_REMINDER_HOUR } from '../reminders/reminder-times.js';
import { fromLocalDateTime, toLocalDateTime } from './local-time.js';

export interface PostponePick {
  startsAt: Date;
  /** A day without a time (a chip or "sexta"); the item keeps its own time of day. */
  allDay: boolean;
}

/**
 * Scheduling rule 20: when a postponed occurrence comes back. A pick with a time is taken
 * as is; a day alone keeps the item's own time of day (an all-day item comes back at the
 * all-day reminder hour). The caller refuses a result that is not after now.
 */
export function calculatePostponedUntil(
  pick: PostponePick,
  item: { startsAt: Date; allDay: boolean },
  timeZone: string,
): Date {
  if (!pick.allDay) return pick.startsAt;
  const day = toLocalDateTime(pick.startsAt, timeZone);
  const own = toLocalDateTime(item.startsAt, timeZone);
  const time = item.allDay
    ? { hour: ALL_DAY_REMINDER_HOUR, minute: 0 }
    : { hour: own.hour, minute: own.minute };
  return fromLocalDateTime({ year: day.year, month: day.month, day: day.day, ...time }, timeZone);
}
