import { fromLocalDateTime, parseLocalDate } from '../scheduling/local-time.js';

// Reminders rules 1, 2 and 4. Offsets are minutes before the event, or before the time to
// leave when the event has travel time.

export type NotificationType = 'commitment' | 'bill' | 'birthday';

/**
 * Offsets a new event gets until notification settings exist (Phase 5): an hour before a
 * commitment, the day before a bill, the morning of a birthday.
 */
export const DEFAULT_REMINDER_OFFSETS: Readonly<Record<NotificationType, readonly number[]>> = {
  commitment: [60],
  bill: [24 * 60],
  birthday: [0],
};

/** An all-day event has no time, so its reminders count back from this hour on its day. */
export const ALL_DAY_REMINDER_HOUR = 9;

const MINUTE_MS = 60 * 1000;

/** Rule 4: the time to leave is the start minus the travel time. */
export function calculateLeaveTime(startsAt: Date, travelMinutes: number | null): Date {
  return new Date(startsAt.getTime() - (travelMinutes ?? 0) * MINUTE_MS);
}

export interface ReminderTarget {
  startsAt: Date;
  /** Local day of the occurrence, YYYY-MM-DD. */
  occursOn: string;
  allDay: boolean;
  travelMinutes: number | null;
}

/** When one reminder of one occurrence fires. */
export function calculateReminderTime(
  target: ReminderTarget,
  offsetMinutes: number,
  timeZone: string,
): Date {
  const day = parseLocalDate(target.occursOn);
  const base =
    target.allDay && day
      ? fromLocalDateTime({ ...day, hour: ALL_DAY_REMINDER_HOUR, minute: 0 }, timeZone)
      : calculateLeaveTime(target.startsAt, target.travelMinutes);
  return new Date(base.getTime() - offsetMinutes * MINUTE_MS);
}
