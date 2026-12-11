import type { Priority } from '@recto/contracts';
import { compareLocalDates, toLocalDateTime } from '../scheduling/local-time.js';

/** Priority rule 6: `low` counts as `normal` this many local days before the date. */
export const LOW_ESCALATES_DAYS_BEFORE = 3;
/** Priority rule 6: `normal` counts as `high` this many local days before the date. */
export const NORMAL_ESCALATES_DAYS_BEFORE = 1;

export interface EscalationInput {
  stored: Priority;
  /** The next open occurrence's start, if the note has a date. */
  dueAt: Date | undefined;
  /** False for done, skipped or snoozed occurrences: they do not escalate (rule 7). */
  isOpen: boolean;
  /** An all-day item is late from the next local day, never during its day (scheduling rule 32). */
  allDay?: boolean;
  /** The `auto_escalate` preference (rule 5); on by default. */
  autoEscalate: boolean;
  now: Date;
  timeZone: string;
}

export interface EffectivePriority {
  priority: Priority;
  /** Rule 6: overdue shows as overdue whatever the priority. */
  isOverdue: boolean;
}

const rank: Record<Priority, number> = { low: 0, normal: 1, high: 2 };
const higherOf = (a: Priority, b: Priority): Priority => (rank[a] >= rank[b] ? a : b);

/**
 * The priority a note is shown with (rules 5 to 7). The stored priority never changes: as the
 * date approaches, `low` counts as `normal` from 3 local days before and anything counts as
 * `high` from 1 local day before.
 */
export function calculateEffectivePriority(input: EscalationInput): EffectivePriority {
  const { stored, dueAt, isOpen, autoEscalate, now, timeZone, allDay = false } = input;
  if (!dueAt || !isOpen) return { priority: stored, isOverdue: false };
  const daysLeft = compareLocalDates(
    toLocalDateTime(dueAt, timeZone),
    toLocalDateTime(now, timeZone),
  );
  const isOverdue = allDay ? daysLeft < 0 : dueAt.getTime() < now.getTime();
  if (!autoEscalate) return { priority: stored, isOverdue };
  let priority = stored;
  if (daysLeft <= LOW_ESCALATES_DAYS_BEFORE) priority = higherOf(priority, 'normal');
  if (daysLeft <= NORMAL_ESCALATES_DAYS_BEFORE) priority = higherOf(priority, 'high');
  return { priority, isOverdue };
}
