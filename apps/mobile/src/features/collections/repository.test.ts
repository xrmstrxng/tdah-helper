import type { CommonPowerSyncDatabase } from '@powersync/common';
import {
  createCollection,
  moveCollection,
  moveCollectionToTrash,
  restoreCollection,
} from './repository';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-10-15T12:00:00.000Z');
const EARLIER = '2026-10-10T12:00:00.000Z';

interface Row {
  id: string;
  parent_id: string | null;
  system_key: string | null;
  deleted_at: string | null;
}

const row = (id: string, parentId: string | null, extra: Partial<Row> = {}): Row => ({
  id,
  parent_id: parentId,
  system_key: null,
  deleted_at: null,
  ...extra,
});

function fakeDatabase(rows: Row[]) {
  const tx = {
    execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
    getAll: jest.fn(() => Promise.resolve(rows)),
    getOptional: jest.fn(() => Promise.resolve({ sort_order: 2 })),
  };
  const db = { writeTransaction: jest.fn((fn: (context: typeof tx) => Promise<void>) => fn(tx)) };
  return { tx, db: db as unknown as CommonPowerSyncDatabase };
}

const updatedIds = (tx: ReturnType<typeof fakeDatabase>['tx']) =>
  tx.execute.mock.calls.map(([, params]) => params?.at(-1));

// home > shopping > grocery (IDs are UUIDs: the row schema checks parent_id)
const GROCERY = '0199e8a0-0000-7000-8000-000000000003';
const tree = [row('home', null), row('shopping', 'home'), row(GROCERY, 'shopping')];

describe('collections repository', () => {
  it('creates a collection after its siblings', async () => {
    const { tx, db } = fakeDatabase(tree);
    await createCollection(db, { name: 'Work', parentId: null, model: 'notes' }, NOW);
    expect(tx.execute.mock.calls[0]?.[1]).toEqual(expect.arrayContaining(['Work', 'notes', 3]));
  });

  it('refuses a fourth level on the device with COLLECTION_DEPTH_EXCEEDED (rule 9)', async () => {
    const { tx, db } = fakeDatabase(tree);
    await expect(
      createCollection(db, { name: 'Too deep', parentId: GROCERY, model: 'notes' }, NOW),
    ).rejects.toMatchObject({ code: 'COLLECTION_DEPTH_EXCEEDED' });
    expect(tx.execute).not.toHaveBeenCalled();
  });

  it('refuses moving a collection into its descendant with COLLECTION_CYCLE (rule 10)', async () => {
    const { db } = fakeDatabase(tree);
    await expect(moveCollection(db, 'home', GROCERY, NOW)).rejects.toMatchObject({
      code: 'COLLECTION_CYCLE',
    });
  });

  it('moves the collection and its sub-collections to Trash together', async () => {
    const { tx, db } = fakeDatabase(tree);
    await moveCollectionToTrash(db, 'home', NOW);
    expect(updatedIds(tx)).toEqual(['home', 'shopping', GROCERY]);
  });

  it('refuses to delete a subtree holding a system collection (rule 15)', async () => {
    const { tx, db } = fakeDatabase([...tree, row('ideas', 'home', { system_key: 'ideas' })]);
    await expect(moveCollectionToTrash(db, 'home', NOW)).rejects.toMatchObject({
      code: 'SYSTEM_COLLECTION_PROTECTED',
    });
    expect(tx.execute).not.toHaveBeenCalled();
  });

  it('restores what one deletion removed, and nothing deleted at another time', async () => {
    const at = '2026-10-14T00:00:00.000Z';
    const { tx, db } = fakeDatabase([
      row('home', null, { deleted_at: at }),
      row('shopping', 'home', { deleted_at: at }),
      row('old', 'home', { deleted_at: EARLIER }),
    ]);
    await restoreCollection(db, 'home', NOW);
    expect(updatedIds(tx)).toEqual(['home', 'shopping']);
  });

  it('restores at the top level when the parent is gone', async () => {
    const { tx, db } = fakeDatabase([
      row('home', null, { deleted_at: EARLIER }),
      row('shopping', 'home', { deleted_at: '2026-10-14T00:00:00.000Z' }),
    ]);
    await restoreCollection(db, 'shopping', NOW);
    expect(tx.execute.mock.calls.at(-1)?.[0]).toContain('SET parent_id = NULL');
  });
});
