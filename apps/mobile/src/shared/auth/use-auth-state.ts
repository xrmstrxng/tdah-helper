import { useSyncExternalStore } from 'react';
import { authSession } from './auth-session-instance';
import type { AuthState } from './auth-session';

const subscribe = (listener: () => void) => authSession.subscribe(listener);
const getSnapshot = () => authSession.getState();

/** Re-renders when the user signs in or out. */
export function useAuthState(): AuthState {
  return useSyncExternalStore(subscribe, getSnapshot);
}
