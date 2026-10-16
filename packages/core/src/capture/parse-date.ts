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

function findNumericDate(text: string, today: LocalDate, locale: DateLocale): DayMatch | undefined {
  const match = NUMERIC_DATE_PATTERN.exec(text);
  if (!match) return undefined;
  const [first, second] = [Number(match[1]), Number(match[2])];
  const [day, month] = locale === 'en' ? [second, first] : [first, second];
  const pad = (value: number) => String(value).padStart(2, '0');
  const read = (year: number) => parseLocalDate(`${String(year)}-${pad(month)}-${pad(day)}`);
  let date = match[3] ? read(Number(match[3])) : read(today.year);
  // Without a year, a day already gone means next year.
  if (!match[3] && date && compareLocalDates(date, today) < 0) date = read(today.year + 1);
  return date && { index: match.index, length: match[0].length, day: date, isWeekday: false };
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
