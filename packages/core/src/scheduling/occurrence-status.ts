import { ALL_DAY_REMINDER_HOUR } from '../reminders/reminder-times.js';
import { addDays, fromLocalDateTime, toLocalDateTime } from './local-time.js';
import type { Occurrence } from './occurrences.js';

// Scheduling rules 9 to 12: each occurrence has its own state. A repeating event keeps it in
// `event_occurrences` rows (one per marked day); a non-repeating one in `events.done_at`.

export type OccurrenceStatus = 'pending' | 'done' | 'skipped' | 'snoozed';

export interface OccurrenceRecord {
  occursOn: string;
  doneAt: string | null;
  snoozedUntil: string | null;
  skipped: boolean;
}

export interface OccurrenceState extends Occurrence {
  status: OccurrenceStatus;
  /** When a snoozed occurrence comes back (reminders rule 3). */
  snoozedUntil: Date | null;
}

/**
 * The state of each occurrence. Only the record with the same day counts, so marking
 * October never changes November. A snooze that has passed is pending again.
 */
export function describeOccurrences(
  occurrences: readonly Occurrence[],
  records: readonly OccurrenceRecord[],
  options: { now: Date; eventDoneAt: string | null; isRepeating: boolean },
): OccurrenceState[] {
  const byDay = new Map(records.map((record) => [record.occursOn, record]));
  return occurrences.map((occurrence) => {
    const record = byDay.get(occurrence.occursOn);
    const doneAt = options.isRepeating ? record?.doneAt : options.eventDoneAt;
    const snoozedUntil = record?.snoozedUntil ? new Date(record.snoozedUntil) : null;
    let status: OccurrenceStatus = 'pending';
    if (doneAt) status = 'done';
    else if (record?.skipped) status = 'skipped';
    else if (snoozedUntil && snoozedUntil > options.now) status = 'snoozed';
    return { ...occurrence, status, snoozedUntil: status === 'snoozed' ? snoozedUntil : null };
  });
}

/** "Snooze 1 day" (reminders rule 6). */
export interface SnoozeTarget {
  now: Date;
  /** The occurrence's start; its local time of day is kept. */
  startsAt: Date;
  allDay: boolean;
  timeZone: string;
}

/**
 * Scheduling rule 20: "Snooze 1 day" brings the occurrence back tomorrow (the local day after
 * the tap) at its own time of day; an all-day item at the all-day reminder hour.
 */
export function calculateSnoozedUntil({ now, startsAt, allDay, timeZone }: SnoozeTarget): Date {
  const tomorrow = addDays(toLocalDateTime(now, timeZone), 1);
  const start = toLocalDateTime(startsAt, timeZone);
  const time = allDay
    ? { hour: ALL_DAY_REMINDER_HOUR, minute: 0 }
    : { hour: start.hour, minute: start.minute };
  return fromLocalDateTime(
    { year: tomorrow.year, month: tomorrow.month, day: tomorrow.day, ...time },
    timeZone,
  );
}

/**
 * The occurrence that needs attention: the oldest one still open (overdue, or back from a
 * snooze), otherwise the next one ahead. Undefined when nothing is left.
 */
export function findCurrentOccurrence(
  states: readonly OccurrenceState[],
  now: Date,
): OccurrenceState | undefined {
  const open = states.filter((state) => state.status === 'pending');
  return (
    open.find((state) => state.startsAt <= now) ??
    states.find(
      (state) => state.startsAt > now && state.status !== 'done' && state.status !== 'skipped',
    )
  );
}
