import { PowerSyncContext } from '@powersync/react';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { initI18n } from '../../../i18n/i18n';
import { DRAFT_DEBOUNCE_MS, useCaptureNote } from './use-capture-note';

initI18n();

jest.mock('expo-crypto', () => ({ getRandomBytes: () => new Uint8Array(16) }));

const NOW = new Date('2026-10-14T12:00:00.000Z');
// Stable across renders, like the default clock.
const clock = () => NOW;

function fakeDatabase(storedDraft?: { title: string; content: string }) {
  const statements = {
    execute: jest.fn((_sql: string, _params?: unknown[]) => Promise.resolve({})),
    getOptional: jest.fn(() => Promise.resolve(storedDraft ?? null)),
    getAll: jest.fn(() => Promise.resolve([])),
  };
  // Transactions run on the same fake, so their statements are recorded with the rest.
  return {
    ...statements,
    writeTransaction: jest.fn((fn: (tx: typeof statements) => Promise<void>) => fn(statements)),
  };
}

type FakeDatabase = ReturnType<typeof fakeDatabase>;

function sqlCalls(db: FakeDatabase, prefix: string) {
  return db.execute.mock.calls.filter(([sql]) => sql.trim().startsWith(prefix));
}

async function renderCapture(db: FakeDatabase) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <PowerSyncContext.Provider value={db as unknown as CommonPowerSyncDatabase}>
      {children}
    </PowerSyncContext.Provider>
  );
  const rendered = await renderHook(() => useCaptureNote(undefined, clock), { wrapper });
  await act(async () => {
    await Promise.resolve();
  });
  return rendered;
}

describe('useCaptureNote', () => {
  let appStateListener: ((state: AppStateStatus) => void) | undefined;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      appStateListener = listener;
      return { remove: jest.fn() };
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('restores the draft left from last time', async () => {
    const { result } = await renderCapture(fakeDatabase({ title: '', content: 'half a thought' }));
    expect(result.current.isRestored).toBe(true);
    expect(result.current.content).toBe('half a thought');
  });

  it('saves the draft 300 ms after typing stops, not on every key', async () => {
    const db = fakeDatabase();
    const { result } = await renderCapture(db);
    await act(() => {
      result.current.setContent('b');
      result.current.setContent('bu');
      result.current.setContent('buy');
    });
    jest.advanceTimersByTime(DRAFT_DEBOUNCE_MS - 1);
    expect(sqlCalls(db, 'INSERT OR REPLACE INTO drafts')).toHaveLength(0);
    jest.advanceTimersByTime(1);
    const saves = sqlCalls(db, 'INSERT OR REPLACE INTO drafts');
    expect(saves).toHaveLength(1);
    expect(saves[0]?.[1]).toEqual(['capture', '', 'buy', NOW.toISOString()]);
  });

  it('saves immediately when the app goes to the background', async () => {
    const db = fakeDatabase();
    const { result } = await renderCapture(db);
    await act(() => {
      result.current.setContent('remember the keys');
    });
    appStateListener?.('background');
    expect(sqlCalls(db, 'INSERT OR REPLACE INTO drafts')[0]?.[1]).toContain('remember the keys');
  });

  it('saves right away when leaving the screen before the debounce fires', async () => {
    const db = fakeDatabase();
    const { result, unmount } = await renderCapture(db);
    await act(() => {
      result.current.setContent('leaving fast');
    });
    await unmount();
    expect(sqlCalls(db, 'INSERT OR REPLACE INTO drafts')[0]?.[1]).toContain('leaving fast');
  });

  it('creates the note and clears the draft on Done', async () => {
    const db = fakeDatabase();
    const { result } = await renderCapture(db);
    await act(() => {
      result.current.setTitle(' Groceries ');
      result.current.setContent('milk, eggs');
    });
    let saved: unknown;
    await act(async () => {
      saved = await result.current.finish();
    });
    expect(saved).toEqual({ noteId: expect.any(String) as string, suggestions: [] });
    const [insert] = sqlCalls(db, 'INSERT INTO notes');
    expect(insert?.[1]).toEqual(expect.arrayContaining(['Groceries', 'milk, eggs', 'normal']));
    expect(sqlCalls(db, 'DELETE FROM drafts')).toHaveLength(1);
    // Done cancels the pending draft save, so the cleared draft is not written back.
    jest.advanceTimersByTime(DRAFT_DEBOUNCE_MS);
    expect(sqlCalls(db, 'INSERT OR REPLACE INTO drafts')).toHaveLength(0);
  });

  it('does not bring the saved note back as the next draft', async () => {
    const db = fakeDatabase();
    const { result, unmount } = await renderCapture(db);
    await act(() => {
      result.current.setContent('call the dentist');
    });
    await act(async () => {
      await result.current.finish();
    });
    // The app goes to the background and the screen closes after Done: both save the draft,
    // which must be empty by now, never the note that was just created.
    appStateListener?.('background');
    await unmount();
    expect(result.current.content).toBe('');
    for (const [, params] of sqlCalls(db, 'INSERT OR REPLACE INTO drafts')) {
      expect(params).not.toContain('call the dentist');
    }
  });

  it('puts the note in every collection picked on capture', async () => {
    const db = fakeDatabase();
    const { result } = await renderCapture(db);
    await act(() => {
      result.current.setContent('ask about the vet');
      result.current.setCollectionIds([
        '00000000-0000-4000-8000-000000000001',
        '00000000-0000-4000-8000-000000000002',
      ]);
    });
    await act(async () => {
      await result.current.finish();
    });
    const memberships = sqlCalls(db, 'INSERT INTO note_collections').map(
      ([, params]) => (params as unknown[])[2],
    );
    expect(memberships).toEqual([
      '00000000-0000-4000-8000-000000000001',
      '00000000-0000-4000-8000-000000000002',
    ]);
  });

  it('saves nothing when Done is tapped on an empty note', async () => {
    const db = fakeDatabase();
    const { result } = await renderCapture(db);
    let saved: unknown = 'not called';
    await act(async () => {
      saved = await result.current.finish();
    });
    expect(saved).toBeUndefined();
    expect(sqlCalls(db, 'INSERT INTO notes')).toHaveLength(0);
  });
});
