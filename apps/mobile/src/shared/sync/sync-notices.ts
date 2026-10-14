import { useSyncExternalStore } from 'react';
import {
  getErrorTranslationKey,
  ApiError,
  toApiErrorCode,
  type ErrorTranslationKey,
} from '../api/api-error';

/**
 * Changes the API rejected (offline behavior rule 7). They were dropped from the upload
 * queue; the screen shows one discreet notice until the user dismisses it.
 */
let pending: ErrorTranslationKey | undefined;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

export function reportRejectedChange(code: string): void {
  pending = getErrorTranslationKey(new ApiError(toApiErrorCode(code)));
  notify();
}

export function dismissSyncNotice(): void {
  pending = undefined;
  notify();
}

/** The translation key of the notice to show, if any. */
export function useSyncNotice(): ErrorTranslationKey | undefined {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => pending,
  );
}
