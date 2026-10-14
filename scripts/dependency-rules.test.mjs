import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { test } from 'node:test';

const root = resolve(import.meta.dirname, '..');

test('core importing React fails the dependency rules', () => {
  const result = spawnSync(
    process.execPath,
    [
      resolve(root, 'node_modules/dependency-cruiser/bin/dependency-cruiser.mjs'),
      'packages',
      '--config',
      resolve(root, '.dependency-cruiser.cjs'),
    ],
    { cwd: resolve(root, 'scripts/fixtures/dependency-violation'), encoding: 'utf8' },
  );
  assert.notEqual(result.status, 0);
  assert.match(result.stdout + result.stderr, /core-is-pure/);
});
