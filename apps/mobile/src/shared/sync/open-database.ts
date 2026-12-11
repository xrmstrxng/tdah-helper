import { SQLJSOpenFactory } from '@powersync/adapter-sql-js';
import type { CommonPowerSyncDatabase } from '@powersync/common';
import { PowerSyncDatabase } from '@powersync/react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { AppSchema } from './app-schema';

// Kept from the old product name: renaming it would orphan the local database (ADR 0032).
const DB_FILENAME = 'echodump.db';

/**
 * Development and production builds use OP-SQLite. Expo Go cannot load native code, so it
 * gets PowerSync's JavaScript adapter, which keeps data in memory only (ADR 0027): notes
 * there disappear when the app closes. The web build uses open-database.web.ts.
 */
export function openDatabase(): CommonPowerSyncDatabase {
  const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
  if (isExpoGo) {
    return new PowerSyncDatabase({
      schema: AppSchema,
      factory: new SQLJSOpenFactory({ dbFilename: DB_FILENAME }),
    });
  }
  return new PowerSyncDatabase({ schema: AppSchema, database: { dbFilename: DB_FILENAME } });
}
