// VariLink build configuration.
// The shared store is a small hosted key/value endpoint that every copy of the app reads and writes.
// It is deliberately unauthenticated: anyone who has the app link can read and write the same record.
window.VARILINK_CONFIG = {
  version: '2.0.0',
  shared: {
    url: 'https://kvdb.io/T9o1DbC9x1pPmcxfovNfLc/varilink-state-v2',
    ttl: '315360000'
  },
  pollMs: 10000
};
