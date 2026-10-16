import { buildTodayAgenda, calculateSnoozedUntil, type AgendaItem } from '@echodump/core';
import { usePowerSync, useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { useNow } from '../../../shared/time/use-now';
import { getEventTitle } from '../notification-texts';
import {
  markOccurrenceDone,
  skipOccurrence,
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
}

const toTarget = (item: AgendaItem): OccurrenceTarget => ({
  eventId: item.eventId,
  noteId: item.noteId,
  occursOn: item.occursOn,
  isRepeating: item.isRepeating,
});

/** Overdue, today and the next commitment, live from the local database. */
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
  });
  return {
    isLoading: events.isLoading,
    now,
    timeZone,
    overdue: agenda.overdue.map(withTitle),
    today: agenda.today.map(withTitle),
    next: agenda.next && withTitle(agenda.next),
    markDone: (item: AgendaItem) => markOccurrenceDone(db, toTarget(item), new Date()),
    snooze: (item: AgendaItem) =>
      snoozeOccurrence(db, toTarget(item), calculateSnoozedUntil(new Date()), new Date()),
    skip: (item: AgendaItem) => skipOccurrence(db, toTarget(item), new Date()),
  };
}
