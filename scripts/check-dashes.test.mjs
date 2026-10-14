import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDashes, isChecked } from './check-dashes.mjs';

test('flags an em dash in a Markdown file', () => {
  const hits = findDashes('docs/a.md', 'fine line\nbad \u2014 line');
  assert.deepEqual(
    hits.map((hit) => hit.line),
    [2],
  );
});

test('flags an en dash', () => {
  assert.equal(findDashes('a.md', '2020\u20132021').length, 1);
});

test('accepts hyphens and minus signs', () => {
  assert.equal(findDashes('a.md', 'local-first, start \u2212 travel').length, 0);
});

test('checks Markdown, locale JSON and source files only', () => {
  assert.equal(isChecked('docs/x.md'), true);
  assert.equal(isChecked('apps/mobile/src/i18n/locales/pt-BR.json'), true);
  assert.equal(isChecked('packages/core/src/a.ts'), true);
  assert.equal(isChecked('package.json'), false);
  assert.equal(isChecked('CHANGELOG.md'), false);
});
