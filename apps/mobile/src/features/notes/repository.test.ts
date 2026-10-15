import type { CommonPowerSyncDatabase } from '@powersync/common';
import { addNoteToCollection, linkNotes, updateNote } from './repository';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-10-15T12:00:00.000Z');

function fakeDatabase() {
  const tx = {
    execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
    getOptional: jest.fn(() => Promise.resolve(null)),
  };
  const db = {
    writeTransaction: jest.fn((fn: (context: typeof tx) => Promise<void>) => fn(tx)),
  };
  return { tx, db: db as unknown as CommonPowerSyncDatabase };
}

function touches(tx: ReturnType<typeof fakeDatabase>['tx']) {
  return tx.execute.mock.calls.filter(([sql]) => sql.includes('last_touched_at'));
}

describe('notes repository', () => {
  it('touches the note and unarchives it when the text changes (auto-archive rules 1 and 5)', async () => {
    const { tx, db } = fakeDatabase();
    await updateNote(db, 'n1', { title: ' Plan ', content: 'details' }, NOW);
    expect(tx.execute.mock.calls[0]?.[1]).toEqual(['Plan', 'details', 'n1']);
    const [touch] = touches(tx);
    expect(touch?.[0]).toContain('archived_at = NULL');
    expect(touch?.[1]).toEqual([NOW.toISOString(), NOW.toISOString(), 'n1']);
  });

  it('touches the note when it joins a collection (rule 6)', async () => {
    const { tx, db } = fakeDatabase();
    await addNoteToCollection(db, 'n1', 'c1', NOW);
    expect(tx.execute.mock.calls[0]?.[0]).toContain('INSERT INTO note_collections');
    expect(touches(tx)).toHaveLength(1);
  });

  it('refuses to link a note to itself with NOTE_LINK_TO_SELF (rule 17)', async () => {
    const { tx, db } = fakeDatabase();
    await expect(linkNotes(db, 'n1', 'n1', NOW)).rejects.toMatchObject({
      code: 'NOTE_LINK_TO_SELF',
    });
    expect(tx.execute).not.toHaveBeenCalled();
  });
});
