// Date fields (a birthday) are stored as ISO 8601 text: `YYYY-MM-DD`, or `--MM-DD` when the
// year is unknown. Phase 4 builds yearly events from this value, so only valid dates pass.

/** Which comes first when the user types a date: day (pt-BR) or month (en). */
export type DateOrder = 'day-first' | 'month-first';

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function isValidDate(day: number, month: number, year: number | undefined): boolean {
  if (month < 1 || month > 12 || day < 1) return false;
  if (month === 2 && day === 29 && year !== undefined) return isLeapYear(year);
  return day <= (DAYS_IN_MONTH[month - 1] ?? 0);
}

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Reads "25/12", "25/12/1990", "12-25" and similar. Returns the stored form, or undefined
 * when the text is not a real date.
 */
export function parseDateInput(text: string, order: DateOrder): string | undefined {
  const parts = text
    .trim()
    .split(/[/.\-\s]+/)
    .filter(Boolean);
  if (parts.length < 2 || parts.length > 3 || parts.some((part) => !/^\d+$/.test(part))) {
    return undefined;
  }
  const [first = 0, second = 0, third] = parts.map(Number);
  const [day, month] = order === 'day-first' ? [first, second] : [second, first];
  if (third !== undefined && (third < 1000 || third > 9999)) return undefined;
  if (!isValidDate(day, month, third)) return undefined;
  const monthDay = `${pad(month)}-${pad(day)}`;
  return third === undefined ? `--${monthDay}` : `${String(third)}-${monthDay}`;
}
