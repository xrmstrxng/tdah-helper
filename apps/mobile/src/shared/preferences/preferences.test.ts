import type { CommonPowerSyncDatabase } from '@powersync/common';
import { readNotificationSettings, readPreferences } from './preferences';
import { savePreferences } from './repository';

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-11-23T12:00:00.000Z');

describe('readPreferences (preferences rule 1)', () => {
  it('gives every default when the user never changed anything', () => {
    expect(readPreferences(undefined)).toMatchObject({
      appearance: 'auto',
      home_summary: false,
      auto_escalate: true,
      auto_archive_days: 30,
    });
  });

  it('reads a device row, with 0 and 1 as booleans', () => {
    expect(
      readPreferences({ id: 'p1', appearance: 'dark', home_summary: 1, auto_archive_days: 60 }),
    ).toMatchObject({ appearance: 'dark', home_summary: true, auto_archive_days: 60 });
  });
});

describe('readNotificationSettings (preferences rule 2)', () => {
  it('starts each type with the reminder defaults', () => {
    expect(readNotificationSettings('commitment', undefined)).toMatchObject({
      type: 'commitment',
      enabled: true,
      default_offsets: [60],
      time_of_day: '09:00',
    });
    expect(readNotificationSettings('bill', undefined).default_offsets).toEqual([1440]);
  });
});

describe('savePreferences', () => {
  function fakeDatabase(existing: Record<string, unknown> | null) {
    const tx = {
      execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
      getOptional: jest.fn(() => Promise.resolve(existing)),
    };
    const db = {
      writeTransaction: jest.fn((fn: (context: typeof tx) => Promise<void>) => fn(tx)),
    };
    return { tx, db: db as unknown as CommonPowerSyncDatabase };
  }

  it('creates the one row the first time', async () => {
    const { tx, db } = fakeDatabase(null);
    await savePreferences(db, { home_summary: true }, NOW);
    const [[sql, params]] = tx.execute.mock.calls as [[string, unknown[]]];
    expect(sql).toContain('INSERT INTO user_preferences');
    expect(params).toEqual(expect.arrayContaining(['auto', 1, 30]));
  });

  it('updates the same row after that, keeping the other values', async () => {
    const { tx, db } = fakeDatabase({ id: 'p1', appearance: 'dark', home_summary: 0 });
    await savePreferences(db, { home_summary: true }, NOW);
    const [[sql, params]] = tx.execute.mock.calls as [[string, unknown[]]];
    expect(sql).toContain('UPDATE user_preferences');
    expect(params[0]).toBe('dark');
    expect(params.at(-1)).toBe('p1');
  });
});
