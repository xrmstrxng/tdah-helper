import { selectNotesToArchive } from '@recto/core';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { INBOX_CANDIDATES_SQL, type InboxCandidateRow } from './queries';
import { PREFERENCES_SQL, readPreferences } from '../../shared/preferences/preferences';
import { archiveNotes } from './repository';

/**
 * Auto-archive rule 3 on this device: Inbox notes untouched for the preference's days (30 by
 * default) get `archived_at`.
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
    { now, autoArchiveDays: await loadAutoArchiveDays(db) },
  );
  await archiveNotes(db, ids, now);
}

async function loadAutoArchiveDays(db: CommonPowerSyncDatabase): Promise<number> {
  const row = await db.getOptional<Record<string, unknown>>(PREFERENCES_SQL);
  return readPreferences(row ?? undefined).auto_archive_days;
}
