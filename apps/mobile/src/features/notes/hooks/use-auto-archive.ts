import { usePowerSync } from '@powersync/react';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { archiveUntouchedNotes } from '../archive-untouched-notes';

const currentTime = () => new Date();

/**
 * Runs auto-archive when the app opens and each time it comes back to the foreground. It
 * waits for the first sync, so a note touched on another device is not archived from stale
 * data. `now` must be a stable function (the default is).
 */
export function useAutoArchive(isSignedIn: boolean, now: () => Date = currentTime) {
  const db = usePowerSync();
  useEffect(() => {
    if (!isSignedIn) return;
    const abort = new AbortController();
    const run = async () => {
      await db.waitForFirstSync(abort.signal);
      if (!abort.signal.aborted) await archiveUntouchedNotes(db, now());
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
