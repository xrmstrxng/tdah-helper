import type { CommonPowerSyncDatabase } from '@powersync/common';
import { archiveUntouchedNotes } from './archive-untouched-notes';
import { INBOX_NOTES_SQL, LIVE_NOTES_SQL } from './queries';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-10-15T12:00:00.000Z');

function fakeDatabase(rows: { id: string; last_touched_at: string }[]) {
  const tx = { execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})) };
  const db = {
    getAll: jest.fn(() => Promise.resolve(rows)),
    getOptional: jest.fn(() => Promise.resolve(null)),
    writeTransaction: jest.fn((fn: (context: typeof tx) => Promise<void>) => fn(tx)),
  };
  return {
    tx,
    writeTransaction: db.writeTransaction,
    db: db as unknown as CommonPowerSyncDatabase,
  };
}

describe('archiveUntouchedNotes (Phase 3 acceptance, auto-archive rules 3 and 4)', () => {
  it('archives an Inbox note untouched for 30 days and leaves a recent one', async () => {
    const { tx, db } = fakeDatabase([
      { id: 'old', last_touched_at: '2026-09-14T12:00:00.000Z' },
      { id: 'recent', last_touched_at: '2026-10-01T12:00:00.000Z' },
    ]);
    await archiveUntouchedNotes(db, NOW);
    expect(tx.execute).toHaveBeenCalledTimes(1);
    expect(tx.execute.mock.calls[0]?.[1]).toEqual([NOW.toISOString(), NOW.toISOString(), 'old']);
  });

  it('writes nothing when every note is recent', async () => {
    const { db, writeTransaction } = fakeDatabase([
      { id: 'recent', last_touched_at: '2026-10-14T12:00:00.000Z' },
    ]);
    await archiveUntouchedNotes(db, NOW);
    expect(writeTransaction).not.toHaveBeenCalled();
  });

  it('takes archived notes out of the Inbox list but not out of search', () => {
    expect(INBOX_NOTES_SQL).toContain('n.archived_at IS NULL');
    expect(LIVE_NOTES_SQL).not.toContain('archived_at');
  });
});
