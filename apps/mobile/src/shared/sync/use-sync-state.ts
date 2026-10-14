import { useQuery, useStatus } from '@powersync/react';
import type { ErrorTranslationKey } from '../api/api-error';
import { useSyncNotice } from './sync-notices';

export interface SyncState {
  /** Not connected and not trying right now. Never shown during the first connection. */
  isOffline: boolean;
  /** Local changes waiting in the upload queue. */
  pendingChanges: number;
  /** A rejected change to tell the user about, as a translation key. */
  notice: ErrorTranslationKey | undefined;
}

export function useSyncState(): SyncState {
  const status = useStatus();
  // ps_crud is PowerSync's upload queue: one row per pending change.
  const { data } = useQuery<{ count: number }>('SELECT COUNT(*) AS count FROM ps_crud');
  const notice = useSyncNotice();
  return {
    isOffline: !status.connected && !status.connecting,
    pendingChanges: data[0]?.count ?? 0,
    notice,
  };
}
