import type { Me } from '@echodump/contracts';

/** What survives an app restart. The access token stays in memory only. */
export interface StoredSession {
  sessionToken: string;
  user: Me;
}

export interface SessionStorage {
  loadStoredSession: () => Promise<StoredSession | undefined>;
  saveStoredSession: (session: StoredSession) => Promise<void>;
  clearStoredSession: () => Promise<void>;
}
