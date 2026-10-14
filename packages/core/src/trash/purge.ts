/** Notes and collections rule 25: items stay restorable in Trash for 30 days. */
export const TRASH_RETENTION_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Items deleted before this instant are purged for good. */
export function calculateTrashPurgeCutoff(now: Date): Date {
  return new Date(now.getTime() - TRASH_RETENTION_DAYS * DAY_MS);
}
