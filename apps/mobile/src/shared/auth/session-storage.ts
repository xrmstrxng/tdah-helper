import * as SecureStore from 'expo-secure-store';
import type { StoredSession } from './stored-session';

// Native: the Keychain (iOS) and the Keystore (Android). The web build uses session-storage.web.ts.
// Kept from the old product name: renaming it would sign everyone out (ADR 0032).
const KEY = 'echodump.session';

export async function loadStoredSession(): Promise<StoredSession | undefined> {
  const value = await SecureStore.getItemAsync(KEY);
  return value ? (JSON.parse(value) as StoredSession) : undefined;
}

export async function saveStoredSession(session: StoredSession): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(session));
}

export async function clearStoredSession(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY);
}
