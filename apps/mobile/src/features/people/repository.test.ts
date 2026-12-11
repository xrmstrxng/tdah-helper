import type { CommonPowerSyncDatabase } from '@powersync/common';
import type { FieldSuggestionRow } from './queries';
import { setPersonField, turnOffSuggestion } from './repository';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-10-15T12:00:00.000Z');
const context = { eventFieldKeys: ['birthday'], timeZone: 'America/Sao_Paulo' };

function fakeDatabase(storedFields = '{}') {
  const tx = {
    execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
    getOptional: jest.fn(() => Promise.resolve({ fields: storedFields })),
    getAll: jest.fn(() => Promise.resolve([])),
  };
  const db = {
    ...tx,
    writeTransaction: jest.fn((fn: (context: typeof tx) => Promise<void>) => fn(tx)),
  };
  return { tx, db: db as unknown as CommonPowerSyncDatabase };
}

const pets: FieldSuggestionRow = {
  id: '00000000-0000-7000-8000-000000000006',
  model: 'person',
  user_id: null,
  key: 'pets',
  label_key: 'fieldSuggestions.pets',
  label: null,
  type: 'list',
  sort_order: 6,
  active: 1,
  creates_event: 0,
};

describe('people repository', () => {
  it('keeps the other fields when one changes, and removes a cleared one (rule 5)', async () => {
    const { tx, db } = fakeDatabase('{"pets":["cat"],"address":"Rua A"}');
    await setPersonField(db, { personId: 'p1', key: 'pets', value: undefined }, context, NOW);
    expect(tx.execute.mock.calls[0]?.[1]?.[0]).toBe('{"address":"Rua A"}');
  });

  it('creates the yearly birthday event with the field (scheduling rule 13)', async () => {
    const { tx, db } = fakeDatabase('{}');
    await setPersonField(db, { personId: 'p1', key: 'birthday', value: '--12-25' }, context, NOW);
    const insert = tx.execute.mock.calls.find(([sql]) => sql.includes('INSERT INTO events'));
    expect(insert?.[1]).toEqual(expect.arrayContaining(['p1', 'birthday', 'FREQ=YEARLY']));
  });

  it("switches a default off with the user's own row, never by editing the default (rule 12)", async () => {
    const { tx, db } = fakeDatabase();
    await turnOffSuggestion(db, pets, 'user-1', NOW);
    const [sql, params] = tx.execute.mock.calls[0] ?? [];
    expect(sql).toContain('INSERT INTO field_suggestions');
    expect(params).toEqual(expect.arrayContaining(['user-1', 'pets', 'fieldSuggestions.pets']));
    // active = 0
    expect(params?.[9]).toBe(0);
  });

  it("updates the user's own row when there already is one", async () => {
    const { tx, db } = fakeDatabase();
    await turnOffSuggestion(db, { ...pets, id: 'mine', user_id: 'user-1' }, 'user-1', NOW);
    expect(tx.execute.mock.calls[0]?.[0]).toContain('UPDATE field_suggestions SET active = 0');
  });
});
