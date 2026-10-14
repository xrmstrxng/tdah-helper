import { authApi } from './auth-api';
import { AuthSession } from './auth-session';
import { clearStoredSession, loadStoredSession, saveStoredSession } from './session-storage';

/** The app's single session. Screens use it through useAuth(). */
export const authSession = new AuthSession({
  api: authApi,
  storage: { loadStoredSession, saveStoredSession, clearStoredSession },
  now: Date.now,
});
