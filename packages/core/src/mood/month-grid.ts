import { formatLocalDate, type LocalDate } from '../scheduling/local-time.js';

export interface CalendarMonth {
  year: number;
  /** 1 to 12. */
  month: number;
}

/** One week of the grid, Sunday first; null pads the days of other months. */
export type CalendarWeek = (string | null)[];

const daysIn = ({ year, month }: CalendarMonth) => new Date(Date.UTC(year, month, 0)).getUTCDate();

/**
 * The month as weeks of local dates (`YYYY-MM-DD`), Sunday first, padded with null so every
 * week has seven days (mood rule 5).
 */
export function buildMonthGrid(calendarMonth: CalendarMonth): CalendarWeek[] {
  const { year, month } = calendarMonth;
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const cells: (string | null)[] = Array.from({ length: firstWeekday }, () => null);
  for (let day = 1; day <= daysIn(calendarMonth); day += 1) {
    cells.push(formatLocalDate({ year, month, day }));
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: CalendarWeek[] = [];
  for (let start = 0; start < cells.length; start += 7) weeks.push(cells.slice(start, start + 7));
  return weeks;
}

/** The month `offset` months away (negative goes back). */
export function shiftMonth({ year, month }: CalendarMonth, offset: number): CalendarMonth {
  const index = year * 12 + (month - 1) + offset;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/** First and last local dates of the month, for range queries. */
export function getMonthBounds(calendarMonth: CalendarMonth): { first: string; last: string } {
  const { year, month } = calendarMonth;
  const at = (day: number): LocalDate => ({ year, month, day });
  return { first: formatLocalDate(at(1)), last: formatLocalDate(at(daysIn(calendarMonth))) };
}
