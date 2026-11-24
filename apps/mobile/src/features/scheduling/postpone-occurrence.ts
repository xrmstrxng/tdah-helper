import { calculatePostponedUntil } from '@recto/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { snoozeOccurrence, type OccurrenceTarget } from './occurrence-repository';
import type { When } from './repository';

export type PostponeOutcome = 'postponed' | 'in-the-past';

/**
 * "Postpone" (scheduling rule 20): the occurrence comes back at the picked moment, never
 * before now. A refused pick changes nothing and the UI says why.
 */
export interface PostponeRequest {
  target: OccurrenceTarget;
  /** The occurrence as it is now, for a day picked without a time. */
  item: When;
  pick: When;
  timeZone: string;
}

export async function postponeOccurrence(
  db: CommonPowerSyncDatabase,
  { target, item, pick, timeZone }: PostponeRequest,
): Promise<PostponeOutcome> {
  const now = new Date();
  const until = calculatePostponedUntil(pick, item, timeZone);
  if (until <= now) return 'in-the-past';
  await snoozeOccurrence(db, target, until, now);
  return 'postponed';
}
