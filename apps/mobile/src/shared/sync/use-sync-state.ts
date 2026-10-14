import { useQuery, useStatus } from '@powersync/react';
import type { ErrorTranslationKey } from '../api/api-error';
import { useSyncNotice } from './sync-notices';

export interface SyncState {
  /**
   * Not connected, after having synced before or after a failed attempt. A first connection
   * that is simply still opening does not count, so the app never flashes "offline" on start.
   */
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
    isOffline:
      !status.connected && (status.hasSynced === true || status.downloadError !== undefined),
    pendingChanges: data[0]?.count ?? 0,
    notice,
  };
}
