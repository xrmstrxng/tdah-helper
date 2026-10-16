import type { CommonPowerSyncDatabase, SyncStatus } from '@powersync/common';
import { waitForNextSync } from './wait-for-next-sync';

const OPENED = new Date('2026-10-15T12:00:00.000Z');

function fakeDatabase(lastSyncedAt: Date | undefined) {
  const listeners: ((status: SyncStatus) => void)[] = [];
  const db = {
    currentStatus: { lastSyncedAt },
    registerListener: (listener: { statusChanged: (status: SyncStatus) => void }) => {
      listeners.push(listener.statusChanged);
      return () => undefined;
    },
  };
  const sync = (at: Date) => {
    db.currentStatus = { lastSyncedAt: at };
    for (const listener of listeners) listener(db.currentStatus as SyncStatus);
  };
  return { db: db as unknown as CommonPowerSyncDatabase, sync };
}

describe('waitForNextSync', () => {
  it('waits past a sync from an earlier session', async () => {
    const { db, sync } = fakeDatabase(new Date('2026-10-14T08:00:00.000Z'));
    let done = false;
    const waiting = waitForNextSync(db, OPENED, new AbortController().signal).then(() => {
      done = true;
    });
    await Promise.resolve();
    expect(done).toBe(false);
    sync(new Date('2026-10-15T12:00:05.000Z'));
    await waiting;
    expect(done).toBe(true);
  });

  it('stops waiting when the screen goes away', async () => {
    const { db } = fakeDatabase(undefined);
    const abort = new AbortController();
    const waiting = waitForNextSync(db, OPENED, abort.signal);
    abort.abort();
    await expect(waiting).resolves.toBe(false);
  });
});
