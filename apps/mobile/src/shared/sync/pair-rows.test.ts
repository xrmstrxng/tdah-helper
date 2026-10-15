import type { LockContext } from '@powersync/common';
import { attachPair, detachPair } from './pair-rows';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-10-15T12:00:00.000Z');

function fakeTransaction(existing: { id: string; deleted_at: string | null } | null) {
  const tx = {
    execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
    getOptional: jest.fn(() => Promise.resolve(existing)),
  };
  return { tx, context: tx as unknown as LockContext };
}

describe('attachPair', () => {
  it('inserts a row when the pair was never joined', async () => {
    const { tx, context } = fakeTransaction(null);
    await attachPair(context, 'note_collections', ['note', 'collection'], NOW);
    const [sql, params] = tx.execute.mock.calls[0] ?? [];
    expect(sql).toContain('INSERT INTO note_collections');
    expect(params).toEqual(expect.arrayContaining(['note', 'collection']));
  });

  it('brings back a removed row instead of inserting a second one for the pair', async () => {
    const { tx, context } = fakeTransaction({ id: 'old', deleted_at: '2026-10-01T00:00:00Z' });
    await attachPair(context, 'note_links', ['a', 'b'], NOW);
    expect(tx.execute).toHaveBeenCalledTimes(1);
    const [sql, params] = tx.execute.mock.calls[0] ?? [];
    expect(sql).toContain('UPDATE note_links SET deleted_at = NULL');
    expect(params).toEqual([NOW.toISOString(), 'old']);
  });

  it('writes nothing when the pair is already joined', async () => {
    const { tx, context } = fakeTransaction({ id: 'live', deleted_at: null });
    await attachPair(context, 'collection_tags', ['collection', 'tag'], NOW);
    expect(tx.execute).not.toHaveBeenCalled();
  });
});

describe('detachPair', () => {
  it('soft deletes the live row so it syncs as a tombstone', async () => {
    const { tx, context } = fakeTransaction(null);
    await detachPair(context, 'note_collections', ['note', 'collection'], NOW);
    const [sql, params] = tx.execute.mock.calls[0] ?? [];
    expect(sql).toContain('UPDATE note_collections SET deleted_at = ?');
    expect(params).toEqual([NOW.toISOString(), NOW.toISOString(), 'note', 'collection']);
  });
});
