import { addDays, fromLocalDateTime, toLocalDateTime } from '../scheduling/local-time.js';

export interface TimeOfDay {
  hour: number;
  minute: number;
}

export interface QuietHours {
  start: TimeOfDay;
  end: TimeOfDay;
  /** Important items still notify inside the window (reminders rule 9). */
  allowsImportant: boolean;
}

/** "22:00" to a time of day; undefined for anything else. */
export function parseTimeOfDay(text: string | null): TimeOfDay | undefined {
  const match = /^(\d{2}):(\d{2})$/.exec(text ?? '');
  if (!match) return undefined;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  return hour < 24 && minute < 60 ? { hour, minute } : undefined;
}

const minutesOf = ({ hour, minute }: TimeOfDay) => hour * 60 + minute;

/**
 * Reminders rule 9: a notification inside the quiet window (local time, possibly across
 * midnight) moves to the end of that window instead of being dropped. Outside it, or with an
 * empty window, the time is unchanged.
 */
export function moveOutOfQuietHours(
  fireAt: Date,
  quiet: Pick<QuietHours, 'start' | 'end'>,
  timeZone: string,
): Date {
  const start = minutesOf(quiet.start);
  const end = minutesOf(quiet.end);
  if (start === end) return fireAt;
  const local = toLocalDateTime(fireAt, timeZone);
  const now = local.hour * 60 + local.minute;
  const crossesMidnight = start > end;
  const isInside = crossesMidnight ? now >= start || now < end : now >= start && now < end;
  if (!isInside) return fireAt;
  // After midnight in a window that started the day before, the end is today; otherwise the
  // end is later today, or tomorrow when the window crosses midnight.
  const endsTomorrow = crossesMidnight && now >= start;
  const day = endsTomorrow ? addDays(local, 1) : local;
  return fromLocalDateTime(
    { year: day.year, month: day.month, day: day.day, ...quiet.end },
    timeZone,
  );
}
