import { buildTodayAgenda, calculateSnoozedUntil, type AgendaItem } from '@recto/core';
import { usePowerSync, useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { useNow } from '../../../shared/time/use-now';
import { getEventTitle } from '../notification-texts';
import {
  markOccurrenceDone,
  snoozeOccurrence,
  type OccurrenceTarget,
} from '../occurrence-repository';
import {
  LIVE_OCCURRENCE_RECORDS_SQL,
  SCHEDULABLE_EVENTS_SQL,
  type EventOccurrenceRow,
  type SchedulableEventRow,
} from '../queries';
import { toSchedulableEvents } from '../schedulable-events';

/** The countdown changes by the minute. */
const REFRESH_MS = 60_000;

export interface TodayItem extends AgendaItem {
  title: string;
  /** The app picked the day (scheduling rule 25). */
  isLater: boolean;
}

const toTarget = (item: AgendaItem): OccurrenceTarget => ({
  eventId: item.eventId,
  noteId: item.noteId,
  occursOn: item.occursOn,
  isRepeating: item.isRepeating,
});

/** Overdue, today, the next commitment and what comes back after today (rule 26). */
export function useToday() {
  const { t } = useTranslation();
  const db = usePowerSync();
  const timeZone = useUserTimeZone();
  const now = useNow(REFRESH_MS);
  const events = useQuery<SchedulableEventRow>(SCHEDULABLE_EVENTS_SQL);
  const records = useQuery<EventOccurrenceRow>(LIVE_OCCURRENCE_RECORDS_SQL);
  const agenda = buildTodayAgenda(toSchedulableEvents(events.data, [], records.data), {
    now,
    timeZone,
  });
  const byId = new Map(events.data.map((row) => [row.id, row]));
  const withTitle = (item: AgendaItem): TodayItem => ({
    ...item,
    title: getEventTitle(byId.get(item.eventId), t),
    isLater: byId.get(item.eventId)?.source === 'later',
  });
  const upcoming = agenda.upcoming.map(withTitle);
  return {
    isLoading: events.isLoading,
    now,
    timeZone,
    overdue: agenda.overdue.map(withTitle),
    today: agenda.today.map(withTitle),
    next: agenda.next && withTitle(agenda.next),
    scheduled: upcoming.filter((item) => !item.isLater),
    later: upcoming.filter((item) => item.isLater),
    markDone: (item: AgendaItem) => markOccurrenceDone(db, toTarget(item), new Date()),
    snooze: (item: AgendaItem) =>
      snoozeOccurrence(db, toTarget(item), calculateSnoozedUntil(new Date()), new Date()),
  };
}
