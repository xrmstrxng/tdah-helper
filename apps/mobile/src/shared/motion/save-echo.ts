import { useSyncExternalStore } from 'react';

// How many notes were saved in this session; the record button's dot pulses on each change.
let saves = 0;
const listeners = new Set<() => void>();

/** Call after a note is saved: the dot pulses once (never loops). */
export function emitSaveEcho(): void {
  saves += 1;
  for (const listener of listeners) listener();
}

/** A number that changes on every save. */
export function useSaveEcho(): number {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => saves,
  );
}
