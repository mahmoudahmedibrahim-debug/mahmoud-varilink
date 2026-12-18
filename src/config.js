// VariLink build configuration.
// The shared store is a small hosted key/value endpoint that every copy of the app reads and writes.
// It is deliberately unauthenticated: anyone who has the app link can read and write the same record.
window.VARILINK_CONFIG = {
  version: '2.1.0',
  // Company access code for the editor. Change it here and rebuild to change the gate.
  // Owner report links (#r-...) are not gated.
  accessCode: 'AAA-VARILINK-MAE-2027',
  shared: {
    url: 'https://kvdb.io/T9o1DbC9x1pPmcxfovNfLc/varilink-state-v2',
    ttl: '315360000'
  },
  pollMs: 10000
};
