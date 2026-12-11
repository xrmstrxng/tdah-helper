import type { StoredSession } from './stored-session';

// Web has no secure enclave. localStorage is readable by any script on the page, so the web
// build must keep a strict Content Security Policy (docs/architecture/security.md).
// Kept from the old product name: renaming it would sign everyone out (ADR 0032).
const KEY = 'echodump.session';

export function loadStoredSession(): Promise<StoredSession | undefined> {
  const value = globalThis.localStorage.getItem(KEY);
  return Promise.resolve(value ? (JSON.parse(value) as StoredSession) : undefined);
}

export function saveStoredSession(session: StoredSession): Promise<void> {
  globalThis.localStorage.setItem(KEY, JSON.stringify(session));
  return Promise.resolve();
}

export function clearStoredSession(): Promise<void> {
  globalThis.localStorage.removeItem(KEY);
  return Promise.resolve();
}
