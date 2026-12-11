import { calculateLeaveTime } from '../reminders/reminder-times.js';
import type { SchedulableEvent } from '../reminders/notification-plan.js';
import { addDays, formatLocalDate, toLocalDateTime } from '../scheduling/local-time.js';
import { describeOccurrences, type OccurrenceStatus } from '../scheduling/occurrence-status.js';
import { listOccurrences } from '../scheduling/occurrences.js';

// The Today view (MVP scope, Browse) and the countdown (scheduling rule 16).

/** Unpaid or undone occurrences from this far back still show as overdue. */
export const OVERDUE_LOOK_BACK_DAYS = 30;
/** The countdown looks this far ahead for the next commitment. */
const NEXT_LOOK_AHEAD_DAYS = 30;

export interface AgendaItem {
  eventId: string;
  noteId: string | null;
  collectionId: string | null;
  occursOn: string;
  /** The local day it is listed under: `occursOn`, or the day a snooze brings it back. */
  showsOn: string;
  startsAt: Date;
  allDay: boolean;
  isRepeating: boolean;
  status: OccurrenceStatus;
  /** Start minus travel time (reminders rule 4); the start itself without travel. */
  leaveAt: Date;
}

export interface TodayAgenda {
  /** Still open from earlier days, oldest first. */
  overdue: AgendaItem[];
  /** Everything on today's local date, in time order; all-day items first. */
  today: AgendaItem[];
  /** The next timed commitment still to come, for the countdown. */
  next: AgendaItem | undefined;
  /** After today, the next open occurrence of each event, soonest first (scheduling rule 26). */
  upcoming: AgendaItem[];
}

/** Every occurrence from the overdue window to the countdown window. */
function toItems(event: SchedulableEvent, now: Date, timeZone: string) {
  const today = toLocalDateTime(now, timeZone);
  const occurrences = listOccurrences(
    event.schedule,
    { from: addDays(today, -OVERDUE_LOOK_BACK_DAYS), to: addDays(today, NEXT_LOOK_AHEAD_DAYS) },
    timeZone,
  );
  const isRepeating = event.schedule.rrule !== null;
  return describeOccurrences(occurrences, event.records, {
    now,
    eventDoneAt: event.doneAt,
    isRepeating,
  }).map((state): AgendaItem => {
    // Scheduling rule 20: a snoozed occurrence belongs to the day and time it comes back.
    const startsAt = state.snoozedUntil ?? state.startsAt;
    return {
      eventId: event.id,
      noteId: event.noteId,
      collectionId: event.collectionId,
      occursOn: state.occursOn,
      showsOn: formatLocalDate(toLocalDateTime(startsAt, timeZone)),
      startsAt,
      allDay: event.schedule.allDay,
      isRepeating,
      status: state.status,
      leaveAt: calculateLeaveTime(startsAt, event.travelMinutes),
    };
  });
}

const byStart = (a: AgendaItem, b: AgendaItem) =>
  Number(b.allDay) - Number(a.allDay) || a.startsAt.getTime() - b.startsAt.getTime();

export function buildTodayAgenda(
  events: readonly SchedulableEvent[],
  options: { now: Date; timeZone: string },
): TodayAgenda {
  const { now, timeZone } = options;
  const todayKey = formatLocalDate(toLocalDateTime(now, timeZone));
  const items = events.flatMap((event) => toItems(event, now, timeZone));
  // Still to do: pending, or waiting to come back from a snooze.
  const isOpen = (item: AgendaItem) => item.status === 'pending' || item.status === 'snoozed';
  const later = items
    .filter((item) => item.showsOn > todayKey && isOpen(item))
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  return {
    overdue: items
      .filter((item) => item.showsOn < todayKey && isOpen(item))
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime()),
    today: items
      .filter((item) => item.showsOn === todayKey && item.status !== 'skipped')
      .sort(byStart),
    next: items
      .filter((item) => !item.allDay && isOpen(item) && item.leaveAt > now)
      .sort((a, b) => a.leaveAt.getTime() - b.leaveAt.getTime())[0],
    upcoming: later.filter(
      (item, index) => later.findIndex((other) => other.eventId === item.eventId) === index,
    ),
  };
}

export interface Countdown {
  hours: number;
  minutes: number;
}

/** Whole hours and minutes until `target`, rounded up so "in 0 min" never shows early. */
export function calculateCountdown(target: Date, now: Date): Countdown {
  const totalMinutes = Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 60_000));
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 };
}
