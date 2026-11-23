import {
  addDays,
  calculateSnoozedUntil,
  describeOccurrences,
  findCurrentOccurrence,
  formatLocalDate,
  listOccurrences,
  toLocalDateTime,
} from '@recto/core';
import { usePowerSync, useQuery } from '@powersync/react';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import {
  markOccurrenceDone,
  skipOccurrence,
  snoozeOccurrence,
  type OccurrenceTarget,
} from '../occurrence-repository';
import { OCCURRENCE_RECORDS_SQL, type EventRow, type OccurrenceRecordRow } from '../queries';

/** How far back an unpaid occurrence still shows as overdue, and how far ahead to look. */
const LOOK_BACK_DAYS = 90;
const LOOK_AHEAD_DAYS = 400;

/** The occurrence that needs attention now, with its actions (scheduling rules 9 to 12). */
export function useCurrentOccurrence(event: EventRow) {
  const db = usePowerSync();
  const timeZone = useUserTimeZone();
  const records = useQuery<OccurrenceRecordRow>(OCCURRENCE_RECORDS_SQL, [event.id]);
  const now = new Date();
  const today = toLocalDateTime(now, timeZone);
  const isRepeating = event.rrule !== null;
  const occurrences = listOccurrences(
    { startsAt: event.starts_at, allDay: event.all_day === 1, rrule: event.rrule },
    { from: addDays(today, -LOOK_BACK_DAYS), to: addDays(today, LOOK_AHEAD_DAYS) },
    timeZone,
  );
  const states = describeOccurrences(
    occurrences,
    records.data.map((row) => ({
      occursOn: row.occurs_on,
      doneAt: row.done_at,
      snoozedUntil: row.snoozed_until,
      skipped: row.skipped === 1,
    })),
    { now, eventDoneAt: event.done_at, isRepeating },
  );
  const current = findCurrentOccurrence(states, now);
  const target: OccurrenceTarget | undefined = current && {
    eventId: event.id,
    noteId: event.note_id,
    occursOn: current.occursOn,
    isRepeating,
  };
  return {
    current,
    isOverdue: current !== undefined && current.startsAt <= now,
    /** Today's or overdue: the only ones Done and Snooze make sense for (scheduling rule 27). */
    isDue: current !== undefined && current.occursOn <= formatLocalDate(today),
    isRepeating,
    markDone: async () => {
      if (target) await markOccurrenceDone(db, target, new Date());
    },
    snooze: async () => {
      if (!target || !current) return;
      const snoozedUntil = calculateSnoozedUntil({
        now: new Date(),
        startsAt: current.startsAt,
        allDay: event.all_day === 1,
        timeZone,
      });
      await snoozeOccurrence(db, target, snoozedUntil, new Date());
    },
    skip: async () => {
      if (target) await skipOccurrence(db, target, new Date());
    },
  };
}
