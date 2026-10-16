import {
  calculateDaysInMonth,
  type Frequency,
  formatRecurrenceRule,
  getWeekday,
  parseRecurrenceRule,
  toLocalDateTime,
  type RecurrenceRule,
} from '@echodump/core';
import { usePowerSync } from '@powersync/react';
import { useUserTimeZone } from '../../../shared/auth/use-user-time-zone';
import { setEventRepetition } from '../repository';

export interface RepetitionChoice {
  key: Frequency;
  rule: RecurrenceRule;
}

/**
 * The repetition of an event with the one-tap options built from its first day: every day,
 * every week on that weekday, every month on that day, every year (scheduling rule 6).
 */
export function useRepetition(event: { id: string; starts_at: string; rrule: string | null }) {
  const db = usePowerSync();
  const timeZone = useUserTimeZone();
  const start = toLocalDateTime(new Date(event.starts_at), timeZone);
  const weekday = getWeekday(start);
  const base = { interval: 1, weekdays: [] };
  const presets: RepetitionChoice[] = [
    { key: 'daily', rule: { ...base, frequency: 'daily' } },
    { key: 'weekly', rule: { ...base, frequency: 'weekly', weekdays: [weekday] } },
    { key: 'monthly', rule: { ...base, frequency: 'monthly', monthDay: start.day } },
    { key: 'yearly', rule: { ...base, frequency: 'yearly' } },
  ];
  const isLastWeek = start.day + 7 > calculateDaysInMonth(start.year, start.month);
  const save = (rule: RecurrenceRule | null) =>
    setEventRepetition(db, event.id, rule ? formatRecurrenceRule(rule) : null, new Date());
  return {
    rule: event.rrule ? parseRecurrenceRule(event.rrule) : undefined,
    rrule: event.rrule,
    presets,
    weekday,
    /** The start's weekday position in its month: 1 to 4, or -1 when it is the last one. */
    weekdayPosition: isLastWeek ? -1 : Math.ceil(start.day / 7),
    monthDay: start.day,
    save,
  };
}
