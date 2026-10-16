/** Auto-archive rule 3: the default number of untouched days before an Inbox note archives. */
export const DEFAULT_AUTO_ARCHIVE_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ArchiveCandidate {
  id: string;
  /** ISO timestamp of the last real change (auto-archive rules 1 and 2). */
  lastTouchedAt: string;
  archivedAt: string | null;
  deletedAt: string | null;
  isInInbox: boolean;
  /** Rule 6: a note with a future event never archives (events arrive in Phase 4). */
  hasUpcomingEvent?: boolean;
}

/** Inbox notes untouched for `autoArchiveDays` (auto-archive rules 3 and 6). */
export function selectNotesToArchive(
  notes: readonly ArchiveCandidate[],
  options: { now: Date; autoArchiveDays: number },
): string[] {
  const cutoff = options.now.getTime() - options.autoArchiveDays * DAY_MS;
  return notes
    .filter(
      (note) =>
        note.isInInbox &&
        note.archivedAt === null &&
        note.deletedAt === null &&
        note.hasUpcomingEvent !== true &&
        Date.parse(note.lastTouchedAt) < cutoff,
    )
    .map((note) => note.id);
}

/** Auto-archive rule 9: the optional review goes through this many notes at a time. */
export const REVIEW_BATCH_SIZE = 5;
