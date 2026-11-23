import type { NotificationType } from '@recto/contracts';
import { addDays, toLocalDateTime } from '../scheduling/local-time.js';
import {
  describeOccurrences,
  type OccurrenceRecord,
  type OccurrenceState,
} from '../scheduling/occurrence-status.js';
import { listOccurrences, type EventSchedule } from '../scheduling/occurrences.js';
import { calculateLeaveTime, calculateReminderTime } from './reminder-times.js';

// Reminders rules 3, 5, 12 to 14: a pure plan of the local notifications to schedule. The
// platform adapter only applies it, so reminders fire without a connection.

/** iOS keeps at most 64 pending local notifications per app (rule 13). */
export const IOS_PENDING_LIMIT = 64;
/** Room left under the limit, so a recompute never runs into it. */
export const PENDING_SAFETY_MARGIN = 4;
/** How far ahead the window looks; it is recomputed on every open and background. */
export const PLAN_HORIZON_DAYS = 30;
/** Overdue occurrences still nag for this long. */
const NAG_LOOK_BACK_DAYS = 7;
/** Until notification settings exist (Phase 5): every 30 minutes, at most 8 times ahead. */
export const NAG_EVERY_MINUTES = 30;
const NAG_REPEATS_AHEAD = 8;

const MINUTE_MS = 60 * 1000;

export interface SchedulableEvent {
  id: string;
  noteId: string | null;
  /** The person, for a birthday. */
  collectionId: string | null;
  type: NotificationType;
  schedule: EventSchedule;
  travelMinutes: number | null;
  nagUntilDone: boolean;
  offsets: readonly number[];
  records: readonly OccurrenceRecord[];
  doneAt: string | null;
}

export type NotificationReason = 'reminder' | 'snooze' | 'nag';

export interface PlannedNotification {
  /** Stable for the same occurrence and moment, so recomputing does not duplicate. */
  key: string;
  eventId: string;
  noteId: string | null;
  collectionId: string | null;
  type: NotificationType;
  occursOn: string;
  startsAt: Date;
  fireAt: Date;
  reason: NotificationReason;
}

export interface PlanOptions {
  now: Date;
  timeZone: string;
  limit?: number;
}

function planOccurrence(
  event: SchedulableEvent,
  state: OccurrenceState,
  options: PlanOptions,
): Omit<PlannedNotification, 'key' | 'eventId' | 'noteId' | 'collectionId' | 'type'>[] {
  const base = { occursOn: state.occursOn, startsAt: state.startsAt };
  if (state.status === 'done' || state.status === 'skipped') return [];
  if (state.status === 'snoozed' && state.snoozedUntil) {
    return [{ ...base, fireAt: state.snoozedUntil, reason: 'snooze' }];
  }
  const target = { ...base, allDay: event.schedule.allDay, travelMinutes: event.travelMinutes };
  const reminders = event.offsets.map((offset) => ({
    ...base,
    fireAt: calculateReminderTime(target, offset, options.timeZone),
    reason: 'reminder' as const,
  }));
  if (!event.nagUntilDone) return reminders;
  // Rule 5: from the time to leave (or start) on, repeat until marked done, snoozed or skipped.
  const from = calculateLeaveTime(state.startsAt, event.travelMinutes).getTime();
  const passed = Math.max(
    0,
    Math.floor((options.now.getTime() - from) / (NAG_EVERY_MINUTES * MINUTE_MS)) + 1,
  );
  const nags = Array.from({ length: NAG_REPEATS_AHEAD }, (_, index) => ({
    ...base,
    fireAt: new Date(from + (passed + index) * NAG_EVERY_MINUTES * MINUTE_MS),
    reason: 'nag' as const,
  }));
  return [...reminders, ...nags];
}

/**
 * The soonest notifications to schedule, at most the iOS limit minus a margin (rule 13). Done
 * and skipped occurrences fire nothing; a snoozed one fires when the snooze ends (rule 3).
 */
export function planNotifications(
  events: readonly SchedulableEvent[],
  options: PlanOptions,
): PlannedNotification[] {
  const today = toLocalDateTime(options.now, options.timeZone);
  const range = {
    from: addDays(today, -NAG_LOOK_BACK_DAYS),
    to: addDays(today, PLAN_HORIZON_DAYS),
  };
  const limit = (options.limit ?? IOS_PENDING_LIMIT) - PENDING_SAFETY_MARGIN;
  const planned: PlannedNotification[] = [];
  for (const event of events) {
    const states = describeOccurrences(
      listOccurrences(event.schedule, range, options.timeZone),
      event.records,
      { now: options.now, eventDoneAt: event.doneAt, isRepeating: event.schedule.rrule !== null },
    );
    for (const state of states) {
      for (const item of planOccurrence(event, state, options)) {
        if (item.fireAt <= options.now) continue;
        planned.push({
          ...item,
          key: `${event.id}:${item.occursOn}:${String(item.fireAt.getTime())}`,
          eventId: event.id,
          noteId: event.noteId,
          collectionId: event.collectionId,
          type: event.type,
        });
      }
    }
  }
  return planned
    .sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime())
    .slice(0, Math.max(0, limit));
}
