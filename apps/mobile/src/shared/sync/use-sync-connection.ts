import { useEffect } from 'react';
import type { AuthState } from '../auth/auth-session';
import { startSync, stopSyncAndClear } from './local-database';

/**
 * Syncs while someone is signed in. Signing out erases the local data so the next person on
 * this device starts empty. Offline, connecting simply waits for the network.
 */
export function useSyncConnection(status: AuthState['status']): void {
  useEffect(() => {
    if (status === 'signed-in') void startSync();
    if (status === 'signed-out') void stopSyncAndClear();
  }, [status]);
}
