import type { CommonPowerSyncDatabase } from '@powersync/common';

/**
 * Resolves once a sync completes after `since`, so the local data includes what other
 * devices changed meanwhile. Unlike `waitForFirstSync`, a sync from an earlier session does
 * not count. Resolves true after that sync, or false when `signal` aborts first (offline,
 * no sync ever completes).
 */
export function waitForNextSync(
  db: CommonPowerSyncDatabase,
  since: Date,
  signal: AbortSignal,
): Promise<boolean> {
  return new Promise((resolve) => {
    const isFresh = () => (db.currentStatus.lastSyncedAt?.getTime() ?? 0) >= since.getTime();
    if (isFresh()) {
      resolve(true);
      return;
    }
    const stop = db.registerListener({
      statusChanged: () => {
        if (!isFresh()) return;
        stop();
        resolve(true);
      },
    });
    signal.addEventListener('abort', () => {
      stop();
      resolve(false);
    });
  });
}
