import { calculatePostponedUntil } from '@recto/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { changeEventDate, type When } from './repository';

export type RescheduleOutcome = 'rescheduled' | 'in-the-past';

export interface RescheduleRequest {
  eventId: string;
  /** The event as it is now, for a day picked without a time. */
  item: When;
  pick: When;
  timeZone: string;
}

/**
 * "Change date" (scheduling rule 29): unlike Postpone, the event itself moves to the picked
 * moment, never before now. A day alone keeps the item's own time; an all-day item stays
 * all-day. A refused pick changes nothing and the UI says why.
 */
export async function rescheduleEvent(
  db: CommonPowerSyncDatabase,
  { eventId, item, pick, timeZone }: RescheduleRequest,
): Promise<RescheduleOutcome> {
  const now = new Date();
  const at = calculatePostponedUntil(pick, item, timeZone);
  if (at <= now) return 'in-the-past';
  const when: When = pick.allDay && item.allDay ? pick : { startsAt: at, allDay: false };
  await changeEventDate(db, eventId, when, now);
  return 'rescheduled';
}
