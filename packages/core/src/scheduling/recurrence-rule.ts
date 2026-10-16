import { AppError } from '@echodump/contracts';
import { parseLocalDate, type LocalDate } from './local-time.js';

// Scheduling rules 5 and 6: repetition is stored as RFC 5545 RRULE text, limited to the
// options the app offers. Anything else is INVALID_RECURRENCE_RULE. See ADR 0029.

export const frequencies = ['daily', 'weekly', 'monthly', 'yearly'] as const;
export type Frequency = (typeof frequencies)[number];

export interface WeekdayPosition {
  /** 0 Sunday to 6 Saturday. */
  weekday: number;
  /** 1 to 4 counts from the start of the month; -1 is the last one. */
  position: number;
}

export interface RecurrenceRule {
  frequency: Frequency;
  /** Every `interval` days, weeks, months or years. */
  interval: number;
  /** Weekly: the days of the week. Empty means the start's weekday. */
  weekdays: number[];
  /** Monthly: this day of the month (rule 7 moves 29 to 31 to the last day when missing). */
  monthDay?: number;
  /** Monthly: a weekday position, such as the last Friday. */
  weekdayPosition?: WeekdayPosition;
  /** Inclusive end day. */
  until?: LocalDate;
  count?: number;
}

const WEEKDAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;
const MAX_INTERVAL = 99;
const MAX_COUNT = 999;
const KNOWN_KEYS = new Set(['FREQ', 'INTERVAL', 'BYDAY', 'BYMONTHDAY', 'UNTIL', 'COUNT']);

function invalid(): never {
  throw new AppError('INVALID_RECURRENCE_RULE');
}

function parseIntegerIn(text: string, min: number, max: number): number {
  if (!/^-?\d+$/.test(text)) invalid();
  const value = Number(text);
  if (value < min || value > max) invalid();
  return value;
}

function parseWeekday(code: string): number {
  const index = WEEKDAY_CODES.indexOf(code as (typeof WEEKDAY_CODES)[number]);
  return index >= 0 ? index : invalid();
}

function parseWeekdayPosition(text: string): WeekdayPosition {
  const match = /^(-1|[1-4])([A-Z]{2})$/.exec(text);
  if (!match) invalid();
  return { position: Number(match[1]), weekday: parseWeekday(match[2] ?? '') };
}

function parseUntil(text: string): LocalDate {
  const match = /^(\d{4})(\d{2})(\d{2})(T\d{6}Z?)?$/.exec(text);
  const date = match
    ? parseLocalDate(`${match[1] ?? ''}-${match[2] ?? ''}-${match[3] ?? ''}`)
    : undefined;
  return date ?? invalid();
}

function readParts(text: string): Map<string, string> {
  const parts = new Map<string, string>();
  for (const part of text
    .trim()
    .replace(/^RRULE:/, '')
    .split(';')) {
    const [key = '', value, ...rest] = part.split('=');
    if (value === undefined || rest.length > 0 || !KNOWN_KEYS.has(key) || parts.has(key)) invalid();
    parts.set(key, value);
  }
  return parts;
}

function readByDay(rule: RecurrenceRule, byDay: string): void {
  if (rule.frequency === 'weekly') {
    rule.weekdays = [...new Set(byDay.split(',').map(parseWeekday))].sort((a, b) => a - b);
  } else if (rule.frequency === 'monthly') {
    rule.weekdayPosition = parseWeekdayPosition(byDay);
  } else {
    invalid();
  }
}

/** Reads a stored rule. Throws INVALID_RECURRENCE_RULE for anything the app does not offer. */
export function parseRecurrenceRule(text: string): RecurrenceRule {
  const parts = readParts(text);
  const frequency = frequencies.find((name) => name.toUpperCase() === parts.get('FREQ'));
  if (!frequency) invalid();
  const rule: RecurrenceRule = {
    frequency,
    interval: parseIntegerIn(parts.get('INTERVAL') ?? '1', 1, MAX_INTERVAL),
    weekdays: [],
  };
  const byDay = parts.get('BYDAY');
  const byMonthDay = parts.get('BYMONTHDAY');
  if (byDay !== undefined && byMonthDay !== undefined) invalid();
  if (byDay !== undefined) readByDay(rule, byDay);
  if (byMonthDay !== undefined) {
    if (frequency !== 'monthly') invalid();
    rule.monthDay = parseIntegerIn(byMonthDay, 1, 31);
  }
  const until = parts.get('UNTIL');
  const count = parts.get('COUNT');
  if (until !== undefined && count !== undefined) invalid();
  if (until !== undefined) rule.until = parseUntil(until);
  if (count !== undefined) rule.count = parseIntegerIn(count, 1, MAX_COUNT);
  return rule;
}

/** The stored form of a rule built by the picker. */
export function formatRecurrenceRule(rule: RecurrenceRule): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const parts = [`FREQ=${rule.frequency.toUpperCase()}`];
  if (rule.interval !== 1) parts.push(`INTERVAL=${String(rule.interval)}`);
  if (rule.frequency === 'weekly' && rule.weekdays.length > 0) {
    parts.push(`BYDAY=${rule.weekdays.map((day) => WEEKDAY_CODES[day] ?? '').join(',')}`);
  }
  if (rule.frequency === 'monthly' && rule.weekdayPosition) {
    const { position, weekday } = rule.weekdayPosition;
    parts.push(`BYDAY=${String(position)}${WEEKDAY_CODES[weekday] ?? ''}`);
  } else if (rule.frequency === 'monthly' && rule.monthDay !== undefined) {
    parts.push(`BYMONTHDAY=${String(rule.monthDay)}`);
  }
  if (rule.until) {
    const { year, month, day } = rule.until;
    parts.push(`UNTIL=${String(year)}${pad(month)}${pad(day)}`);
  }
  if (rule.count !== undefined) parts.push(`COUNT=${String(rule.count)}`);
  return parts.join(';');
}
