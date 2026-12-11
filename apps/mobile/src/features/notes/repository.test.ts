import type { CommonPowerSyncDatabase } from '@powersync/common';
import { addNoteToCollection, createNote, linkNotes, updateNote } from './repository';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-10-15T12:00:00.000Z');
const CHECKLIST = { model: 'checklist', system_key: 'grocery' };

function fakeDatabase(defaultPriority: string | null = null) {
  const tx = {
    execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
    // Only collection lookups find a row: a Grocery-like checklist.
    getOptional: jest.fn((sql: string) =>
      Promise.resolve(sql.includes('FROM collections') ? CHECKLIST : null),
    ),
    getAll: jest.fn(() => Promise.resolve([{ default_priority: defaultPriority }])),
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

  it('creates a note inside a checklist as a shopping item that joins it (rule 4)', async () => {
    const { tx, db } = fakeDatabase();
    await createNote(db, { title: '', content: 'milk' }, NOW, 'c1');
    const [insertNote, insertMembership] = tx.execute.mock.calls;
    expect(insertNote?.[1]).toEqual(expect.arrayContaining(['shopping_item', 'milk']));
    expect(insertMembership?.[0]).toContain('INSERT INTO note_collections');
    expect(insertMembership?.[1]).toEqual(expect.arrayContaining(['c1']));
  });

  it("starts a note with its collection's default priority (priority rule 3)", async () => {
    const { tx, db } = fakeDatabase('high');
    await createNote(db, { title: '', content: 'electricity bill' }, NOW, 'c1');
    const [insertNote] = tx.execute.mock.calls;
    expect(insertNote?.[1]).toEqual(expect.arrayContaining(['electricity bill', 'high']));
  });

  it('refuses to link a note to itself with NOTE_LINK_TO_SELF (rule 17)', async () => {
    const { tx, db } = fakeDatabase();
    await expect(linkNotes(db, 'n1', 'n1', NOW)).rejects.toMatchObject({
      code: 'NOTE_LINK_TO_SELF',
    });
    expect(tx.execute).not.toHaveBeenCalled();
  });
});
