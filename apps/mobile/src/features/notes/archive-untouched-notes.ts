import { DEFAULT_AUTO_ARCHIVE_DAYS, selectNotesToArchive } from '@echodump/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { INBOX_CANDIDATES_SQL, type InboxCandidateRow } from './queries';
import { archiveNotes } from './repository';

/**
 * Auto-archive rule 3 on this device: Inbox notes untouched for 30 days get `archived_at`.
 * The preference to change the number of days arrives with settings; until then the
 * default applies.
 */
export async function archiveUntouchedNotes(db: CommonPowerSyncDatabase, now: Date) {
  const rows = await db.getAll<InboxCandidateRow>(INBOX_CANDIDATES_SQL);
  const ids = selectNotesToArchive(
    rows.map((row) => ({
      id: row.id,
      lastTouchedAt: row.last_touched_at,
      archivedAt: null,
      deletedAt: null,
      isInInbox: true,
    })),
    { now, autoArchiveDays: DEFAULT_AUTO_ARCHIVE_DAYS },
  );
  await archiveNotes(db, ids, now);
}
