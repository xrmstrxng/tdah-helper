import type { TimeOfDay } from '../reminders/quiet-hours.js';
import { normalizeForMatching } from '../shared/text.js';
import {
  addDays,
  compareLocalDates,
  fromLocalDateTime,
  getWeekday,
  parseLocalDate,
  toLocalDateTime,
  type LocalDate,
} from '../scheduling/local-time.js';

// Scheduling rule 3: a date typed in a note ("sexta 15h", "friday 3pm") pre-fills the date
// chips. Parsing is pure: the locale, now and the timezone are parameters.

export type DateLocale = 'en' | 'pt-BR';

export interface DateMention {
  startsAt: Date;
  /** True when only a day was typed. */
  allDay: boolean;
  /** The words that were read as the date, as typed, so the UI can show them. */
  text: string;
}

export interface ParseDateOptions {
  locale: DateLocale;
  now: Date;
  timeZone: string;
}

interface Match {
  index: number;
  length: number;
}

interface DayMatch extends Match {
  day: LocalDate;
  /** A weekday may roll to next week when its time already passed today. */
  isWeekday: boolean;
}

interface TimeMatch extends Match {
  hour: number;
  minute: number;
}

const RELATIVE_DAYS: Record<string, number> = {
  today: 0,
  tonight: 0,
  tomorrow: 1,
  hoje: 0,
  amanha: 1,
  'depois de amanha': 2,
  'day after tomorrow': 2,
};

const WEEKDAYS: Record<string, number> = {
  sunday: 0,
  sun: 0,
  domingo: 0,
  dom: 0,
  monday: 1,
  mon: 1,
  segunda: 1,
  seg: 1,
  tuesday: 2,
  tue: 2,
  tues: 2,
  terca: 2,
  ter: 2,
  wednesday: 3,
  wed: 3,
  quarta: 3,
  qua: 3,
  thursday: 4,
  thu: 4,
  thurs: 4,
  quinta: 4,
  qui: 4,
  friday: 5,
  fri: 5,
  sexta: 5,
  sex: 5,
  saturday: 6,
  sat: 6,
  sabado: 6,
  sab: 6,
};

const MONTHS_EN: Record<string, number> = {
  january: 1,
  jan: 1,
  february: 2,
  feb: 2,
  march: 3,
  mar: 3,
  april: 4,
  apr: 4,
  may: 5,
  june: 6,
  jun: 6,
  july: 7,
  jul: 7,
  august: 8,
  aug: 8,
  september: 9,
  sep: 9,
  sept: 9,
  october: 10,
  oct: 10,
  november: 11,
  nov: 11,
  december: 12,
  dec: 12,
};

const MONTHS_PT: Record<string, number> = {
  janeiro: 1,
  jan: 1,
  fevereiro: 2,
  fev: 2,
  marco: 3,
  mar: 3,
  abril: 4,
  abr: 4,
  maio: 5,
  mai: 5,
  junho: 6,
  jun: 6,
  julho: 7,
  jul: 7,
  agosto: 8,
  ago: 8,
  setembro: 9,
  set: 9,
  outubro: 10,
  out: 10,
  novembro: 11,
  nov: 11,
  dezembro: 12,
  dez: 12,
};

const MONTHS = { ...MONTHS_EN, ...MONTHS_PT };

const alternatives = (words: Record<string, number>) =>
  Object.keys(words)
    .sort((a, b) => b.length - a.length)
    .join('|');

// Accents are removed before matching, and normalizing keeps the text length, so indexes
// found in the normalized text point at the same words in what the user typed.
const RELATIVE_PATTERN = new RegExp(`\\b(${alternatives(RELATIVE_DAYS)})\\b`);
const WEEKDAY_PATTERN = new RegExp(
  `\\b(?:(?:next|proxima|proximo)\\s+)?(${alternatives(WEEKDAYS)})(?:-feira|\\s+feira)?(\\s+que\\s+vem)?\\b`,
);
const NUMERIC_DATE_PATTERN = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/;
// "2 de dezembro", "2 dec", "December 2nd", "quarta, 2 de dezembro de 2027": a weekday before
// the date is part of it, so it leaves the text with the date (rule 28).
const WEEKDAY_BEFORE = `(?:(?:${alternatives(WEEKDAYS)})(?:-feira|\\s+feira)?,?\\s+)?`;
const ORDINAL = '(?:st|nd|rd|th)?';
const MONTH_DATE_PATTERN = new RegExp(
  `\\b${WEEKDAY_BEFORE}(?:(\\d{1,2})${ORDINAL}\\s+(?:de\\s+)?(${alternatives(MONTHS)})|(${alternatives(MONTHS)})\\s+(\\d{1,2})${ORDINAL})(?:,?\\s+(?:de\\s+)?(\\d{4}))?\\b`,
);
const TIME_PATTERNS: { pattern: RegExp; read: (match: RegExpExecArray) => [number, number] }[] = [
  // 3pm, 3:30 pm, 11am
  {
    pattern: /\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/,
    read: (m) => [(Number(m[1]) % 12) + (m[3] === 'pm' ? 12 : 0), Number(m[2] ?? 0)],
  },
  // 15h, 15h30, as 9h
  { pattern: /\b(?:as\s+)?(\d{1,2})h(\d{2})?\b/, read: (m) => [Number(m[1]), Number(m[2] ?? 0)] },
  // 15:00, at 9:30
  { pattern: /\b(?:at\s+|as\s+)?(\d{1,2}):(\d{2})\b/, read: (m) => [Number(m[1]), Number(m[2])] },
  { pattern: /\b(noon|meio-dia|meio dia)\b/, read: () => [12, 0] },
];

function findDay(text: string, today: LocalDate, locale: DateLocale): DayMatch | undefined {
  const named = findMonthDate(text, today, locale);
  if (named) return named;
  const relative = RELATIVE_PATTERN.exec(text);
  if (relative) {
    const offset = RELATIVE_DAYS[relative[1] ?? ''] ?? 0;
    return {
      index: relative.index,
      length: relative[0].length,
      day: addDays(today, offset),
      isWeekday: false,
    };
  }
  const weekday = WEEKDAY_PATTERN.exec(text);
  if (weekday) {
    const target = WEEKDAYS[weekday[1] ?? ''] ?? 0;
    const isNextWeek =
      weekday[0].startsWith('next') || weekday[0].startsWith('proxim') || Boolean(weekday[2]);
    const ahead = (target - getWeekday(today) + 7) % 7;
    const offset = isNextWeek && ahead === 0 ? 7 : ahead;
    return {
      index: weekday.index,
      length: weekday[0].length,
      day: addDays(today, offset),
      isWeekday: !isNextWeek,
    };
  }
  return findNumericDate(text, today, locale);
}

/** The date on `day` of `month`, this year unless given; without a year, a day already gone means next year. */
function toDate(day: number, month: number, year: number | undefined, today: LocalDate) {
  const pad = (value: number) => String(value).padStart(2, '0');
  const read = (inYear: number) => parseLocalDate(`${String(inYear)}-${pad(month)}-${pad(day)}`);
  const date = read(year ?? today.year);
  if (year === undefined && date && compareLocalDates(date, today) < 0) return read(today.year + 1);
  return date;
}

const toDayMatch = (match: RegExpExecArray, date: LocalDate | undefined) =>
  date && { index: match.index, length: match[0].length, day: date, isWeekday: false };

function findNumericDate(text: string, today: LocalDate, locale: DateLocale): DayMatch | undefined {
  const match = NUMERIC_DATE_PATTERN.exec(text);
  if (!match) return undefined;
  const [first, second] = [Number(match[1]), Number(match[2])];
  const [day, month] = locale === 'en' ? [second, first] : [first, second];
  const year = match[3] ? Number(match[3]) : undefined;
  return toDayMatch(match, toDate(day, month, year, today));
}

/** A day with its month's name. Month first ("December 2nd") takes an English month: "out 3" is not October. */
function findMonthDate(text: string, today: LocalDate, locale: DateLocale): DayMatch | undefined {
  const match = MONTH_DATE_PATTERN.exec(text);
  if (!match) return undefined;
  const isMonthFirst = match[3] !== undefined;
  if (isMonthFirst && (locale !== 'en' || !((match[3] ?? '') in MONTHS_EN))) return undefined;
  const day = Number(match[1] ?? match[4]);
  const month = MONTHS[match[2] ?? match[3] ?? ''] ?? 0;
  const year = match[5] ? Number(match[5]) : undefined;
  return toDayMatch(match, toDate(day, month, year, today));
}

function findTime(text: string): TimeMatch | undefined {
  for (const { pattern, read } of TIME_PATTERNS) {
    const match = pattern.exec(text);
    if (!match) continue;
    const [hour, minute] = read(match);
    if (hour > 23 || minute > 59) continue;
    return { index: match.index, length: match[0].length, hour, minute };
  }
  return undefined;
}

/** A time typed on its own ("15h", "9:30", "3pm"), or undefined when there is none. */
export function parseTypedTime(typed: string): TimeOfDay | undefined {
  const time = findTime(normalizeForMatching(typed.normalize('NFC')));
  return time && { hour: time.hour, minute: time.minute };
}

/** The same local day as `day` at `time` (scheduling rule 31). */
export function atTimeOfDay(day: Date, time: TimeOfDay, timeZone: string): Date {
  return fromLocalDateTime({ ...toLocalDateTime(day, timeZone), ...time }, timeZone);
}

function spanText(original: string, matches: readonly Match[]): string {
  const start = Math.min(...matches.map((match) => match.index));
  const end = Math.max(...matches.map((match) => match.index + match.length));
  return original.slice(start, end).trim();
}

/** The first date or time mentioned in `text`, or undefined when there is none. */
export function parseDateMention(
  typed: string,
  options: ParseDateOptions,
): DateMention | undefined {
  // Composed form first, so one typed letter is one character in both strings.
  const text = typed.normalize('NFC');
  const normalized = normalizeForMatching(text);
  const now = toLocalDateTime(options.now, options.timeZone);
  const day = findDay(normalized, now, options.locale);
  const time = findTime(normalized);
  if (!day && !time) return undefined;
  const matches = [day, time].filter((match): match is DayMatch | TimeMatch => match !== undefined);
  if (!time) {
    const startsAt = fromLocalDateTime(
      { ...(day?.day ?? now), hour: 0, minute: 0 },
      options.timeZone,
    );
    return { startsAt, allDay: true, text: spanText(text, matches) };
  }
  const at = (date: LocalDate) =>
    fromLocalDateTime({ ...date, hour: time.hour, minute: time.minute }, options.timeZone);
  let startsAt = at(day?.day ?? now);
  // A time alone, or this weekday, already past today means the next one.
  if (startsAt <= options.now && (!day || day.isWeekday)) {
    startsAt = at(addDays(day?.day ?? now, day ? 7 : 1));
  }
  return { startsAt, allDay: false, text: spanText(text, matches) };
}
