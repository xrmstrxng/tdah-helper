import assert from 'node:assert/strict';
import { test } from 'node:test';
import lint from '@commitlint/lint';
import load from '@commitlint/load';

const config = await load({}, { file: 'commitlint.config.mjs', cwd: process.cwd() });
const check = (message) =>
  lint(message, config.rules, {
    plugins: config.plugins,
    parserOpts: config.parserPreset?.parserOpts,
  });

test('accepts a Conventional Commit', async () => {
  assert.equal((await check('feat(core): add recurrence expansion')).valid, true);
});

test('rejects a non Conventional subject', async () => {
  assert.equal((await check('Added some stuff')).valid, false);
});

test('rejects an em dash in the subject', async () => {
  assert.equal((await check('fix(api): handle errors \u2014 properly')).valid, false);
});

test('rejects an en dash in the body', async () => {
  assert.equal((await check('fix(api): handle errors\n\nSee 1\u20132')).valid, false);
});

test('rejects an unknown scope', async () => {
  assert.equal((await check('feat(website): add page')).valid, false);
});
