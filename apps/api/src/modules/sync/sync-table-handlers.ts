import type { SyncedTable, SyncOperation } from '@echodump/contracts';

/** Applies one uploaded change to a table, through the service of the module that owns it. */
export type SyncTableHandler = (
  userId: string,
  operation: SyncOperation,
  now: Date,
) => Promise<void>;

export type SyncTableHandlers = Readonly<Record<SyncedTable, SyncTableHandler>>;

/** Injection token for the table to handler map, built in `SyncModule`. */
export const SYNC_TABLE_HANDLERS = Symbol('SYNC_TABLE_HANDLERS');
