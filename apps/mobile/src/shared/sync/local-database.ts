import { authSession } from '../auth/auth-session-instance';
import { createBackendConnector } from './backend-connector';
import { openDatabase } from './open-database';

/** The app's single local database (one instance per file, as PowerSync requires). */
export const localDatabase = openDatabase();

/** Starts streaming this user's rows down and the upload queue up. Safe to call again. */
export async function startSync(): Promise<void> {
  await localDatabase.connect(createBackendConnector(authSession));
}

/**
 * Stops syncing and erases every local row, so the next person on this device starts
 * empty. Changes that never reached the server are lost; sign-out warns about them.
 */
export async function stopSyncAndClear(): Promise<void> {
  await localDatabase.disconnectAndClear();
}
