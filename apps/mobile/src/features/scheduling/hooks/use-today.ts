import { prioritySchema } from '@recto/contracts';
import {
  buildHighlightBudget,
  buildTodayAgenda,
  calculateEffectivePriority,
  type AgendaItem,
  type HighlightCandidate,
} from '@recto/core';
import { usePowerSync, useQuery } from '@powersync/react';
import { useTranslation } from 'react-i18next';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { usePreferences } from '../../../shared/preferences/use-preferences';
import { useNow } from '../../../shared/time/use-now';
import { getEventTitle } from '../notification-texts';
import { markOccurrenceDone, type OccurrenceTarget } from '../occurrence-repository';
import { postponeOccurrence } from '../postpone-occurrence';
import type { When } from '../repository';
import {
  LIVE_OCCURRENCE_RECORDS_SQL,
  SCHEDULABLE_EVENTS_SQL,
  type EventOccurrenceRow,
  type SchedulableEventRow,
} from '../queries';
import { toSchedulableEvents } from '../schedulable-events';

/** The countdown changes by the minute. */
const REFRESH_MS = 60_000;

export interface TodayItem extends AgendaItem, HighlightCandidate {
  title: string;
  /** The app picked the day (scheduling rule 25). */
  isLater: boolean;
  /** A person's date (scheduling rule 13), shown as a tile on Home (rule 48). */
  isPersonDate: boolean;
  fieldKey: string | null;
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
  const { preferences } = usePreferences();
  const now = useNow(REFRESH_MS);
  const events = useQuery<SchedulableEventRow>(SCHEDULABLE_EVENTS_SQL);
  const records = useQuery<EventOccurrenceRow>(LIVE_OCCURRENCE_RECORDS_SQL);
  const agenda = buildTodayAgenda(toSchedulableEvents(events.data, [], records.data), {
    now,
    timeZone,
  });
  const byId = new Map(events.data.map((row) => [row.id, row]));
  const withTitle = (item: AgendaItem): TodayItem => {
    const row = byId.get(item.eventId);
    // Priority rules 5 to 7.
    const effective = calculateEffectivePriority({
      stored: prioritySchema.catch('normal').parse(row?.note_priority ?? 'normal'),
      dueAt: item.startsAt,
      allDay: item.allDay,
      isOpen: item.status === 'pending',
      autoEscalate: preferences.auto_escalate,
      now,
      timeZone,
    });
    return {
      ...item,
      ...effective,
      id: `${item.eventId}:${item.occursOn}`,
      dueAt: item.startsAt,
      sortOrder: 0,
      title: getEventTitle(row, t),
      isLater: row?.source === 'later',
      isPersonDate: row?.source === 'person_field',
      fieldKey: row?.source_field ?? null,
    };
  };
  const upcoming = agenda.upcoming.map(withTitle);
  const todayItems = [...agenda.overdue, ...agenda.today].map(withTitle);
  const open = todayItems.filter((item) => item.status === 'pending');
  return {
    isLoading: events.isLoading,
    now,
    timeZone,
    overdue: agenda.overdue.map(withTitle),
    today: agenda.today.map(withTitle),
    next: agenda.next && withTitle(agenda.next),
    /** Today's open items through the highlight budget (priority rules 8, 9 and 12). */
    budget: buildHighlightBudget(open),
    /** Done today, shown last and plain. */
    doneToday: todayItems.filter((item) => item.status === 'done'),
    scheduled: upcoming.filter((item) => !item.isLater),
    later: upcoming.filter((item) => item.isLater),
    markDone: (item: AgendaItem) => markOccurrenceDone(db, toTarget(item), new Date()),
    /** "Postpone" to a picked moment, never before now (scheduling rule 20). */
    postpone: (item: AgendaItem, when: When) =>
      postponeOccurrence(db, { target: toTarget(item), item, pick: when, timeZone }),
  };
}
