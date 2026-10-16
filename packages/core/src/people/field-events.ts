import { fromLocalDateTime, parseLocalDate } from '../scheduling/local-time.js';

// Scheduling rules 13 to 15: a person field whose suggestion creates an event (a birthday)
// keeps one yearly all-day event in step with its value.

export const FIELD_EVENT_RRULE = 'FREQ=YEARLY';

/**
 * A date without a year starts in 2000, a leap year, so February 29 stays the 29th in leap
 * years and falls on the 28th in the others (rule 15).
 */
const YEARLESS_BASE_YEAR = 2000;

/** Midnight of the stored date in `timeZone`; undefined for anything that is not a date. */
export function calculateFieldEventStart(value: unknown, timeZone: string): Date | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.startsWith('--') ? `${String(YEARLESS_BASE_YEAR)}${value.slice(1)}` : value;
  const day = parseLocalDate(text);
  return day && fromLocalDateTime({ ...day, hour: 0, minute: 0 }, timeZone);
}

export interface FieldEvent {
  id: string;
  sourceField: string;
  startsAt: string;
  deletedAt: string | null;
}

export type FieldEventChange =
  | { kind: 'create'; sourceField: string; startsAt: Date }
  | { kind: 'update'; id: string; startsAt: Date }
  | { kind: 'delete'; id: string };

/**
 * What to write so each event-creating field has exactly its event: create it when the field
 * is filled, move it when the date changes (rule 14), soft-delete it when the field is
 * cleared. An event deleted earlier is brought back instead of making a second one.
 */
export function planFieldEvents(
  fields: Readonly<Record<string, unknown>>,
  eventFieldKeys: readonly string[],
  existing: readonly FieldEvent[],
  timeZone: string,
): FieldEventChange[] {
  const changes: FieldEventChange[] = [];
  for (const key of eventFieldKeys) {
    const start = calculateFieldEventStart(fields[key], timeZone);
    const event = existing.find((candidate) => candidate.sourceField === key);
    if (!start) {
      if (event && event.deletedAt === null) changes.push({ kind: 'delete', id: event.id });
    } else if (!event) {
      changes.push({ kind: 'create', sourceField: key, startsAt: start });
    } else if (event.deletedAt !== null || Date.parse(event.startsAt) !== start.getTime()) {
      changes.push({ kind: 'update', id: event.id, startsAt: start });
    }
  }
  return changes;
}
