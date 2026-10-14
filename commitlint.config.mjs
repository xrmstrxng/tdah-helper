const DASHES = /[\u2013\u2014]/;

/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'no-dashes': ({ raw }) => [
          !DASHES.test(raw ?? ''),
          'em dashes and en dashes are not allowed; use commas, colons or parentheses',
        ],
      },
    },
  ],
  rules: {
    'no-dashes': [2, 'always'],
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'perf',
        'refactor',
        'docs',
        'test',
        'build',
        'ci',
        'chore',
        'style',
        'revert',
      ],
    ],
    'scope-enum': [
      2,
      'always',
      ['mobile', 'api', 'core', 'contracts', 'ui', 'infra', 'repo', 'deps'],
    ],
    'header-max-length': [2, 'always', 100],
  },
};
