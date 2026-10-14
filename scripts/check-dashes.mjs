#!/usr/bin/env node
// Writing style rule: em dashes and en dashes are not allowed in prose (docs, locale files,
// source comments). Source files are checked entirely: UI text lives in locale files, so a
// dash in code is either a comment or a string that should not exist.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const FORBIDDEN = /[\u2013\u2014]/;
const CHECKED = /(\.md|\/locales\/[^/]+\.json|\.(ts|tsx|js|mjs|cjs))$/;
const SKIPPED = /(^|\/)(CHANGELOG\.md|LICENSE)$/;

export function findDashes(path, text) {
  return text
    .split('\n')
    .map((line, index) => ({ path, line: index + 1, text: line.trim() }))
    .filter((entry) => FORBIDDEN.test(entry.text));
}

export function isChecked(path) {
  return CHECKED.test(path) && !SKIPPED.test(path);
}

function listRepositoryFiles() {
  const output = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {
    encoding: 'utf8',
  });
  return output.split('\n').filter(Boolean);
}

function main(paths) {
  const files = (paths.length > 0 ? paths : listRepositoryFiles()).filter(isChecked);
  const hits = files.flatMap((path) => findDashes(path, readFileSync(path, 'utf8')));
  for (const hit of hits) {
    console.error(`${hit.path}:${hit.line}: em/en dash found: ${hit.text}`);
  }
  if (hits.length > 0) {
    console.error('\nUse commas, colons, parentheses or separate sentences instead.');
    process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2).map((path) => path.replaceAll('\\', '/')));
}
