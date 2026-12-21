// Runs the integration tests against a real PostgreSQL server, using the DB_* settings in .env.
// Everything happens in a temporary schema that is dropped afterwards, so existing data is untouched.
const { spawnSync } = require('child_process');

const result = spawnSync(
  process.execPath,
  [require.resolve('jest/bin/jest'), '--runInBand', 'tests/integration.test.js'],
  { stdio: 'inherit', env: { ...process.env, RUN_INTEGRATION: '1' } }
);
process.exit(result.status ?? 1);
