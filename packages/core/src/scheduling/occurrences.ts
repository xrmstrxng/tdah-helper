import { AppError } from '@echodump/contracts';
import {
  addDays,
  calculateDaysInMonth,
  compareLocalDates,
  formatLocalDate,
  fromLocalDateTime,
  getWeekday,
  parseLocalDate,
  toLocalDateTime,
  type LocalDate,
} from './local-time.js';
import { parseRecurrenceRule, type RecurrenceRule } from './recurrence-rule.js';

// Scheduling rules 7 to 9: occurrences are computed, never stored. Each one is named by its
// local day and keeps the start's wall clock time in the user's timezone.

export interface EventSchedule {
  /** ISO instant of the first occurrence. */
  startsAt: string;
  allDay: boolean;
  rrule: string | null;
}

export interface Occurrence {
  /** Local day, YYYY-MM-DD: the key of `event_occurrences`. */
  occursOn: string;
  startsAt: Date;
}

export interface DayRange {
  from: LocalDate;
  /** Inclusive. */
  to: LocalDate;
}

/** Day `day` of the month, or its last day when the month is shorter (rules 7 and 15). */
function clampToMonth(year: number, month: number, day: number): LocalDate {
  return { year, month, day: Math.min(day, calculateDaysInMonth(year, month)) };
}

function addMonths({ year, month }: LocalDate, months: number): { year: number; month: number } {
  const index = year * 12 + (month - 1) + months;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

function findWeekdayInMonth(year: number, month: number, position: number, weekday: number) {
  const last = calculateDaysInMonth(year, month);
  const days = Array.from({ length: last }, (_, index) => ({ year, month, day: index + 1 })).filter(
    (date) => getWeekday(date) === weekday,
  );
  return position === -1 ? days.at(-1) : days[position - 1];
}

/** Candidate days of period `index` (the n-th day, week, month or year from the start). */
function listPeriodDays(rule: RecurrenceRule, start: LocalDate, index: number): LocalDate[] {
  const step = index * rule.interval;
  if (rule.frequency === 'daily') return [addDays(start, step)];
  if (rule.frequency === 'weekly') {
    // Weeks start on Monday (RFC 5545 default WKST).
    const monday = addDays(start, -((getWeekday(start) + 6) % 7) + step * 7);
    const weekdays = rule.weekdays.length > 0 ? rule.weekdays : [getWeekday(start)];
    return weekdays.map((weekday) => addDays(monday, (weekday + 6) % 7));
  }
  if (rule.frequency === 'monthly') {
    const { year, month } = addMonths(start, step);
    if (rule.weekdayPosition) {
      const { position, weekday } = rule.weekdayPosition;
      const day = findWeekdayInMonth(year, month, position, weekday);
      return day ? [day] : [];
    }
    return [clampToMonth(year, month, rule.monthDay ?? start.day)];
  }
  return [clampToMonth(start.year + step, start.month, start.day)];
}

/** Stops runaway expansion of a malformed series; far beyond any real schedule. */
const MAX_PERIODS = 50_000;

/** The local days a series happens on within `range`, in order. */
export function listOccurrenceDays(
  start: LocalDate,
  rule: RecurrenceRule,
  range: DayRange,
): LocalDate[] {
  const days: LocalDate[] = [];
  let produced = 0;
  for (let index = 0; index < MAX_PERIODS; index++) {
    const candidates = listPeriodDays(rule, start, index).sort(compareLocalDates);
    if (candidates.length > 0 && candidates.every((day) => compareLocalDates(day, range.to) > 0)) {
      break;
    }
    for (const day of candidates) {
      if (compareLocalDates(day, start) < 0) continue;
      if (rule.until && compareLocalDates(day, rule.until) > 0) return days;
      if (rule.count !== undefined && produced >= rule.count) return days;
      produced++;
      if (compareLocalDates(day, range.from) >= 0 && compareLocalDates(day, range.to) <= 0) {
        days.push(day);
      }
    }
  }
  return days;
}

/** Every occurrence of an event within `range`, as instants in `timeZone`. */
export function listOccurrences(
  schedule: EventSchedule,
  range: DayRange,
  timeZone: string,
): Occurrence[] {
  const first = toLocalDateTime(new Date(schedule.startsAt), timeZone);
  const rule = schedule.rrule ? parseRecurrenceRule(schedule.rrule) : undefined;
  const days = rule
    ? listOccurrenceDays(first, rule, range)
    : [first].filter(
        (day) => compareLocalDates(day, range.from) >= 0 && compareLocalDates(day, range.to) <= 0,
      );
  return days.map((day) => ({
    occursOn: formatLocalDate(day),
    // All-day events start at midnight; others keep the first occurrence's wall clock time.
    startsAt: fromLocalDateTime(
      {
        ...day,
        hour: schedule.allDay ? 0 : first.hour,
        minute: schedule.allDay ? 0 : first.minute,
      },
      timeZone,
    ),
  }));
}

/** Rule 11: marking a day the series does not produce fails with OCCURRENCE_NOT_IN_SERIES. */
export function assertOccursOn(schedule: EventSchedule, occursOn: string, timeZone: string): void {
  const day = parseLocalDate(occursOn);
  if (!day || listOccurrences(schedule, { from: day, to: day }, timeZone).length === 0) {
    throw new AppError('OCCURRENCE_NOT_IN_SERIES');
  }
}
