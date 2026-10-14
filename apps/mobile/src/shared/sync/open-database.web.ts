import type { CommonPowerSyncDatabase } from '@powersync/common';
import { PowerSyncDatabase } from '@powersync/web';
import { AppSchema } from './app-schema';

const DB_FILENAME = 'echodump.db';

// Copied from @powersync/web by the `postinstall` script into public/@powersync.
const WORKER_URL = '/@powersync/worker.js';

/** SQLite compiled to WebAssembly, persisted by the browser. */
export function openDatabase(): CommonPowerSyncDatabase {
  return new PowerSyncDatabase({
    schema: AppSchema,
    database: { dbFilename: DB_FILENAME, worker: WORKER_URL },
    sync: { worker: WORKER_URL },
  });
}
