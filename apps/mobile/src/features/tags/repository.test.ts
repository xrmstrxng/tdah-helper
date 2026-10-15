import type { CommonPowerSyncDatabase } from '@powersync/common';
import { createTag } from './repository';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-10-15T12:00:00.000Z');

function fakeDatabase(liveNames: string[]) {
  const tx = {
    execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
    getAll: jest.fn(() => Promise.resolve(liveNames.map((name) => ({ name })))),
  };
  const db = { writeTransaction: jest.fn((fn: (context: typeof tx) => Promise<void>) => fn(tx)) };
  return { tx, db: db as unknown as CommonPowerSyncDatabase };
}

describe('createTag', () => {
  it('creates a tag inline (people and tags rule 17)', async () => {
    const { tx, db } = fakeDatabase(['Work']);
    await createTag(db, 'Família', NOW);
    expect(tx.execute.mock.calls[0]?.[1]).toEqual(expect.arrayContaining(['Família']));
  });

  it('refuses a name already taken, ignoring case and accents (rule 15)', async () => {
    const { tx, db } = fakeDatabase(['Família']);
    await expect(createTag(db, 'familia', NOW)).rejects.toMatchObject({ code: 'TAG_NAME_TAKEN' });
    expect(tx.execute).not.toHaveBeenCalled();
  });
});
