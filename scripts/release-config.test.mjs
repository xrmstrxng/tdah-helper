// Dry run of the versioning rules: feeds commits through release-please's own strategy,
// configured from release-please-config.json, without needing GitHub access.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import Ajv from 'ajv';

const require = createRequire(import.meta.url);
const { configSchema } = require('release-please');
const { parseConventionalCommits } = require('release-please/build/src/commit');
const { Version } = require('release-please/build/src/version');
const {
  DefaultVersioningStrategy,
} = require('release-please/build/src/versioning-strategies/default');

const config = JSON.parse(readFileSync('release-please-config.json', 'utf8'));
const manifest = JSON.parse(readFileSync('.release-please-manifest.json', 'utf8'));
const strategy = new DefaultVersioningStrategy({
  bumpMinorPreMajor: config['bump-minor-pre-major'],
  bumpPatchForMinorPreMajor: config['bump-patch-for-minor-pre-major'],
});

const bump = (from, ...messages) =>
  strategy
    .bump(
      Version.parse(from),
      parseConventionalCommits(messages.map((message, i) => ({ sha: `${i}`, message }))),
    )
    .toString();

test('config matches the release-please schema', () => {
  const ajv = new Ajv({ strict: false });
  assert.equal(ajv.validate(configSchema, config), true, ajv.errorsText());
});

test('every manifest package starts at 0.1.0 and has config', () => {
  for (const [path, version] of Object.entries(manifest)) {
    assert.equal(version, '0.1.0');
    assert.ok(config.packages[path], path);
  }
});

test('fix bumps patch', () => {
  assert.equal(bump('0.1.0', 'fix(core): handle day 31'), '0.1.1');
  assert.equal(bump('1.2.3', 'fix(core): handle day 31'), '1.2.4');
});

test('feat bumps minor', () => {
  assert.equal(bump('0.1.0', 'feat(mobile): add browse'), '0.2.0');
  assert.equal(bump('1.2.3', 'feat(mobile): add browse'), '1.3.0');
});

test('breaking change before 1.0.0 bumps minor, never to 1.0.0', () => {
  assert.equal(bump('0.1.0', 'feat(api)!: change sync payload'), '0.2.0');
  assert.equal(bump('0.9.0', 'feat(api)!: change sync payload'), '0.10.0');
});

test('breaking change after 1.0.0 bumps major', () => {
  assert.equal(
    bump('1.2.3', 'feat(api): change sync payload\n\nBREAKING CHANGE: new format'),
    '2.0.0',
  );
});
