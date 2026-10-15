// Replaces @op-engineering/op-sqlite only when the dev server runs for Expo Go (metro.config.js).
// The app uses PowerSync's in-memory adapter there, so these are never called.
function unavailable() {
  throw new Error('OP-SQLite is not available in Expo Go. Use a development build.');
}

module.exports = { open: unavailable, getDylibPath: unavailable };
