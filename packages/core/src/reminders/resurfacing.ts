import { RESURFACING_DAILY_LIMIT_MAX } from '@recto/contracts';
import {
  addDays,
  formatLocalDate,
  fromLocalDateTime,
  parseLocalDate,
  toLocalDateTime,
  type LocalDate,
} from '../scheduling/local-time.js';
import { PLAN_HORIZON_DAYS } from './notification-plan.js';
import { moveOutOfQuietHours, type QuietHours, type TimeOfDay } from './quiet-hours.js';

/** When a day gets more than one, they come this far apart. */
const SPACING_HOURS = 3;

/** Days since 1970-01-01, so every day has a stable index for the rotation. */
function dayIndex(date: LocalDate): number {
  return Math.round(Date.UTC(date.year, date.month - 1, date.day) / (24 * 60 * 60 * 1000));
}

/**
 * The notes a day resurfaces (reminders rules 10, 16 and 17): at most `limit`, walking the
 * pool in a fixed order day after day, so every note comes back before any repeats. The
 * pick depends only on the pool and the day, so Home and the notifications agree.
 */
export function pickResurfacedNotes<T extends { id: string }>(
  pool: readonly T[],
  localDate: string,
  limit: number,
): T[] {
  const date = parseLocalDate(localDate);
  const count = Math.min(Math.max(0, Math.floor(limit)), pool.length);
  if (!date || count === 0) return [];
  const ordered = [...pool].sort((a, b) => a.id.localeCompare(b.id));
  const start = (dayIndex(date) * count) % ordered.length;
  return Array.from({ length: count }, (_, k) => ordered[(start + k) % ordered.length] as T);
}

export interface ResurfacingPlanOptions {
  now: Date;
  timeZone: string;
  /** Per local day (rule 10). */
  dailyLimit: number;
  /** When the first one of the day fires. */
  timeOfDay: TimeOfDay;
  quietHours?: QuietHours | undefined;
  horizonDays?: number;
}

export interface PlannedResurfacing {
  /** Stable for the same note and day, so recomputing does not duplicate. */
  key: string;
  noteId: string;
  localDate: string;
  fireAt: Date;
}

/** The "remember this?" notifications of the coming days, soonest first (rules 10 and 16). */
export function planResurfacing(
  pool: readonly { id: string }[],
  options: ResurfacingPlanOptions,
): PlannedResurfacing[] {
  const limit = Math.min(options.dailyLimit, RESURFACING_DAILY_LIMIT_MAX);
  if (limit <= 0 || pool.length === 0) return [];
  const today = toLocalDateTime(options.now, options.timeZone);
  const planned: PlannedResurfacing[] = [];
  for (let offset = 0; offset <= (options.horizonDays ?? PLAN_HORIZON_DAYS); offset += 1) {
    const day = addDays(today, offset);
    const localDate = formatLocalDate(day);
    pickResurfacedNotes(pool, localDate, limit).forEach((note, k) => {
      const at = fromLocalDateTime(
        {
          ...day,
          hour: options.timeOfDay.hour + k * SPACING_HOURS,
          minute: options.timeOfDay.minute,
        },
        options.timeZone,
      );
      const fireAt = options.quietHours
        ? moveOutOfQuietHours(at, options.quietHours, options.timeZone)
        : at;
      if (fireAt > options.now) {
        planned.push({
          key: `resurfacing:${note.id}:${localDate}`,
          noteId: note.id,
          localDate,
          fireAt,
        });
      }
    });
  }
  return planned.sort((a, b) => a.fireAt.getTime() - b.fireAt.getTime());
}
