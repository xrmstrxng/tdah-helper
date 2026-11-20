import { calculateLocalDayStart } from './local-time.js';

/** Scheduling rule 25: "Later" brings a note back this many local days ahead. */
export const LATER_DAYS_AHEAD = 3;

/** The all-day start the app picks for "Later": the start of the local day three days ahead. */
export function calculateLaterStart(now: Date, timeZone: string): Date {
  return calculateLocalDayStart(now, timeZone, LATER_DAYS_AHEAD);
}
