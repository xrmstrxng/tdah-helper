import { usePowerSync } from '@powersync/react';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { waitForNextSync } from '../../../shared/sync/wait-for-next-sync';
import { archiveUntouchedNotes } from '../archive-untouched-notes';

const currentTime = () => new Date();

/**
 * Runs auto-archive when the app opens and each time it comes back to the foreground, after
 * the next sync completes: a note touched on another device must not be archived from stale
 * local data. `now` must be a stable function (the default is).
 */
export function useAutoArchive(isSignedIn: boolean, now: () => Date = currentTime) {
  const db = usePowerSync();
  useEffect(() => {
    if (!isSignedIn) return;
    const abort = new AbortController();
    const run = async () => {
      // Leaving or signing out before the sync finishes skips this run; the next open retries.
      if (await waitForNextSync(db, now(), abort.signal)) await archiveUntouchedNotes(db, now());
    };
    void run();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void run();
    });
    return () => {
      abort.abort();
      subscription.remove();
    };
  }, [db, isSignedIn, now]);
}
