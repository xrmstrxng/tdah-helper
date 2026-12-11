import { useSyncExternalStore } from 'react';

// Which notes were saved in this session: the record button's dot pulses on each one, and
// the saved note is highlighted for a moment where it shows up next.

export interface SaveEcho {
  /** How many notes were saved; changes on every save. */
  saves: number;
  /** The last note saved, and when. */
  noteId: string | null;
  at: number;
}

let echo: SaveEcho = { saves: 0, noteId: null, at: 0 };
const listeners = new Set<() => void>();
/** How long the saved note stays "fresh" for the list that will show it. */
const FRESH_MS = 5000;
let forget: ReturnType<typeof setTimeout> | undefined;

const notify = () => {
  for (const listener of listeners) listener();
};

/** Call after a note is saved: the dot pulses once (never loops), the note glows once. */
export function emitSaveEcho(noteId: string | null = null): void {
  echo = { saves: echo.saves + 1, noteId, at: Date.now() };
  notify();
  clearTimeout(forget);
  forget = setTimeout(() => {
    echo = { ...echo, noteId: null };
    notify();
  }, FRESH_MS);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** A number that changes on every save. */
export function useSaveEcho(): number {
  return useSyncExternalStore(subscribe, () => echo.saves);
}

/** The whole echo: the last saved note, for the list that will show it. */
export function useLastSave(): SaveEcho {
  return useSyncExternalStore(subscribe, () => echo);
}
