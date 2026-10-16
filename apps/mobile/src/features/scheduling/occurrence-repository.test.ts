import type { CommonPowerSyncDatabase } from '@powersync/common';
import { markOccurrenceDone, skipOccurrence } from './occurrence-repository';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2027-10-10T15:00:00.000Z');

function fakeDatabase() {
  const tx = {
    execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
    getOptional: jest.fn(() => Promise.resolve(null)),
  };
  const db = { writeTransaction: jest.fn((fn: (context: typeof tx) => Promise<void>) => fn(tx)) };
  return { tx, db: db as unknown as CommonPowerSyncDatabase };
}

const sqls = (tx: ReturnType<typeof fakeDatabase>['tx']) =>
  tx.execute.mock.calls.map(([sql]) => sql);

describe('occurrence writes (scheduling rules 9 to 12)', () => {
  it('marks one day of a repeating event in its own row, nothing else', async () => {
    const { tx, db } = fakeDatabase();
    await markOccurrenceDone(
      db,
      { eventId: 'e1', noteId: 'n1', occursOn: '2027-10-10', isRepeating: true },
      NOW,
    );
    expect(sqls(tx)[0]).toContain('INSERT INTO event_occurrences');
    expect(tx.execute.mock.calls[1]?.[1]).toEqual([
      NOW.toISOString(),
      null,
      0,
      NOW.toISOString(),
      'e1',
      '2027-10-10',
    ]);
    expect(sqls(tx).some((sql) => sql.includes('UPDATE events'))).toBe(false);
  });

  it('marks a one-off event done on the event itself (rule 12)', async () => {
    const { tx, db } = fakeDatabase();
    await markOccurrenceDone(
      db,
      { eventId: 'e1', noteId: null, occursOn: '2027-10-10', isRepeating: false },
      NOW,
    );
    expect(sqls(tx)).toEqual(['UPDATE events SET done_at = ?, updated_at = ? WHERE id = ?']);
  });

  it('skips one day and touches the note', async () => {
    const { tx, db } = fakeDatabase();
    await skipOccurrence(
      db,
      { eventId: 'e1', noteId: 'n1', occursOn: '2027-11-10', isRepeating: true },
      NOW,
    );
    expect(tx.execute.mock.calls[1]?.[1]?.[2]).toBe(1);
    expect(sqls(tx).at(-1)).toContain('UPDATE notes SET last_touched_at');
  });
});
