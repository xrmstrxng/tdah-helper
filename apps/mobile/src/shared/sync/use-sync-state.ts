import { useQuery, useStatus } from '@powersync/react';
import { useEffect, useState } from 'react';
import type { ErrorTranslationKey } from '../api/api-error';
import { useSyncNotice } from './sync-notices';

/**
 * How long the connection must stay down before "offline" shows. Reopening the app takes a
 * moment to reconnect, and PowerSync reports "connecting" both then and while retrying
 * offline, so only a lasting disconnection tells the two apart.
 */
export const OFFLINE_GRACE_MS = 5000;

export interface SyncState {
  /**
   * Not connected for a while, after having synced before or after a failed attempt. Opening
   * the app never flashes "offline" while the connection comes up.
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
  const isDisconnected =
    !status.connected && (status.hasSynced === true || status.downloadError !== undefined);
  const [hasStayedDisconnected, setHasStayedDisconnected] = useState(false);

  useEffect(() => {
    if (!isDisconnected) return;
    const timer = setTimeout(() => {
      setHasStayedDisconnected(true);
    }, OFFLINE_GRACE_MS);
    return () => {
      clearTimeout(timer);
      setHasStayedDisconnected(false);
    };
  }, [isDisconnected]);

  return {
    isOffline: isDisconnected && hasStayedDisconnected,
    pendingChanges: data[0]?.count ?? 0,
    notice,
  };
}
