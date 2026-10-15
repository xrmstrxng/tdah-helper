// @ts-check
const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const stubs = path.resolve(__dirname, 'src/shared/sync/metro-stubs');

// Expo Go has no native OP-SQLite, and the package throws as soon as it is imported. When
// the dev server runs for Expo Go (`expo start --go`) it gets a stub: the app uses the
// in-memory adapter there and never calls OP-SQLite (src/shared/sync/open-database.ts).
const isExpoGo = process.argv.includes('--go');

// The in-memory adapter (sql.js) imports node:fs and node:crypto but only uses them when it
// runs inside Node. On devices they resolve to an empty module.
const isFromSqlJsAdapter = (/** @type {string} */ origin) =>
  origin.includes(`${path.sep}@powersync${path.sep}adapter-sql-js${path.sep}`);

const defaultResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (isExpoGo && moduleName === '@op-engineering/op-sqlite') {
    return { type: 'sourceFile', filePath: path.join(stubs, 'op-sqlite-expo-go.js') };
  }
  if (moduleName.startsWith('node:') && isFromSqlJsAdapter(context.originModulePath)) {
    return { type: 'sourceFile', filePath: path.join(stubs, 'empty.js') };
  }
  return defaultResolve
    ? defaultResolve(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
