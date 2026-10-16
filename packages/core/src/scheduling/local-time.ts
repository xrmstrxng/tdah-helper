// Calendar math in the user's timezone (scheduling rule 4). Instants are UTC `Date`s; a local
// day or wall time is plain numbers, converted with `Intl` (available in Node and Hermes).

export interface LocalDate {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
}

export interface LocalDateTime extends LocalDate {
  hour: number;
  minute: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

const formatters = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/** The wall clock in `timeZone` at `instant`. */
export function toLocalDateTime(instant: Date, timeZone: string): LocalDateTime {
  const parts = getFormatter(timeZone).formatToParts(instant);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return {
    year: value('year'),
    month: value('month'),
    day: value('day'),
    hour: value('hour') % 24,
    minute: value('minute'),
  };
}

function wallClockAsUtc(local: LocalDateTime): number {
  return Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute);
}

/**
 * The instant when the wall clock in `timeZone` shows `local`. In a daylight saving gap the
 * time moves forward; in an overlap the first of the two instants wins.
 */
export function fromLocalDateTime(local: LocalDateTime, timeZone: string): Date {
  const target = wallClockAsUtc(local);
  let guess = target;
  // Two corrections settle any offset, including the day of a daylight saving change.
  for (let step = 0; step < 2; step++) {
    const offset = wallClockAsUtc(toLocalDateTime(new Date(guess), timeZone)) - guess;
    guess = target - offset;
  }
  return new Date(guess);
}

export function formatLocalDate({ year, month, day }: LocalDate): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}`;
}

/** Reads `YYYY-MM-DD`. Undefined when it is not a real date. */
export function parseLocalDate(text: string): LocalDate | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return undefined;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  if (date.month < 1 || date.month > 12 || date.day < 1) return undefined;
  return date.day <= calculateDaysInMonth(date.year, date.month) ? date : undefined;
}

export function calculateDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function toDayNumber({ year, month, day }: LocalDate): number {
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

function fromDayNumber(dayNumber: number): LocalDate {
  const date = new Date(dayNumber * DAY_MS);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

export function addDays(date: LocalDate, days: number): LocalDate {
  return fromDayNumber(toDayNumber(date) + days);
}

/** Negative when `a` is before `b`. */
export function compareLocalDates(a: LocalDate, b: LocalDate): number {
  return toDayNumber(a) - toDayNumber(b);
}

/** 0 Sunday to 6 Saturday. */
export function getWeekday(date: LocalDate): number {
  return new Date(toDayNumber(date) * DAY_MS).getUTCDay();
}

/** Midnight in `timeZone` on the day `daysAhead` days after `instant`'s local day. */
export function calculateLocalDayStart(instant: Date, timeZone: string, daysAhead: number): Date {
  const day = addDays(toLocalDateTime(instant, timeZone), daysAhead);
  return fromLocalDateTime({ ...day, hour: 0, minute: 0 }, timeZone);
}
