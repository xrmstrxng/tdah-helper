import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { confirmOwner } from './device-auth';

// One unlock opens every locked item until the app leaves the foreground (lock rule 2).
let unlocked = false;
const listeners = new Set<() => void>();

function setUnlocked(next: boolean) {
  if (unlocked === next) return;
  unlocked = next;
  for (const listener of listeners) listener();
}

/** Asks the owner once; true when locked items may show. */
export async function unlockSession(promptMessage: string): Promise<boolean> {
  if (unlocked) return true;
  const confirmed = await confirmOwner(promptMessage);
  if (confirmed) setUnlocked(true);
  return confirmed;
}

export function useIsUnlocked(): boolean {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => unlocked,
  );
}

/** Mounted once at the root: leaving the app locks everything again. */
export function useRelockInBackground(): void {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') setUnlocked(false);
    });
    return () => {
      subscription.remove();
    };
  }, []);
}
