import {
  SYNC_UPLOAD_MAX_OPERATIONS,
  type SyncCredentials,
  type SyncOperation,
  type SyncUploadResponse,
} from '@echodump/contracts';
import type {
  CommonPowerSyncDatabase,
  CrudEntry,
  PowerSyncBackendConnector,
  PowerSyncCredentials,
} from '@powersync/common';
import { requestAuthorized } from '../api/request-authorized';
import type { AuthSession } from '../auth/auth-session';
import { reportRejectedChange } from './sync-notices';

function toSyncOperation(entry: CrudEntry): SyncOperation {
  return {
    op: entry.op,
    table: entry.table,
    id: entry.id,
    ...(entry.opData && { data: entry.opData }),
  };
}

function splitIntoBatches<T>(items: T[], size: number): T[][] {
  const batches: T[][] = [];
  for (let start = 0; start < items.length; start += size) {
    batches.push(items.slice(start, start + size));
  }
  return batches;
}

/**
 * How PowerSync talks to our API (docs/architecture/sync.md). A thrown error means "try
 * again later" (offline, 5xx); a rejected change is reported and dropped so the queue moves.
 */
export function createBackendConnector(session: AuthSession): PowerSyncBackendConnector {
  return {
    async fetchCredentials(): Promise<PowerSyncCredentials> {
      const credentials = await requestAuthorized<SyncCredentials>(session, '/v1/sync/token', {
        method: 'POST',
      });
      return {
        endpoint: credentials.endpoint,
        token: credentials.token,
        expiresAt: new Date(credentials.expiresAt),
      };
    },

    async uploadData(database: CommonPowerSyncDatabase): Promise<void> {
      const transaction = await database.getNextCrudTransaction();
      if (!transaction) return;
      const operations = transaction.crud.map(toSyncOperation);
      for (const batch of splitIntoBatches(operations, SYNC_UPLOAD_MAX_OPERATIONS)) {
        const { results } = await requestAuthorized<SyncUploadResponse>(
          session,
          '/v1/sync/upload',
          {
            method: 'POST',
            body: { operations: batch },
          },
        );
        for (const result of results) {
          if (result.status === 'rejected') reportRejectedChange(result.code ?? 'INTERNAL_ERROR');
        }
      }
      await transaction.complete();
    },
  };
}
