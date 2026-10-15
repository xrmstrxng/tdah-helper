// @ts-check
import js from '@eslint/js';
import { builtinRules } from 'eslint/use-at-your-own-risk';
import i18next from 'eslint-plugin-i18next';
import { importX } from 'eslint-plugin-import-x';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// ESLint allows one severity per rule, so the warn level of max-lines is an alias of the
// core rule. Warn at 500 asks "does this file have two responsibilities?", error at 800 blocks.
const sizePlugin = {
  rules: { 'max-lines-warn': /** @type {any} */ (builtinRules.get('max-lines')) },
};

const sizeLimits = {
  plugins: { size: sizePlugin },
  rules: {
    'size/max-lines-warn': ['warn', { max: 500, skipBlankLines: true, skipComments: true }],
    'max-lines': ['error', { max: 800, skipBlankLines: true, skipComments: true }],
    'max-lines-per-function': ['warn', { max: 80, skipBlankLines: true, skipComments: true }],
    complexity: ['error', 15],
    'max-depth': ['error', 4],
    'max-params': ['error', 4],
  },
};

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.expo/**',
      '**/.turbo/**',
      '**/coverage/**',
      'apps/mobile/ios/**',
      'apps/mobile/android/**',
      'apps/mobile/expo-env.d.ts',
      // Copied from @powersync/web by the app's postinstall script.
      'apps/mobile/public/@powersync/**',
      'scripts/fixtures/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        // Config files outside each package's tsconfig get the default project.
        projectService: {
          allowDefaultProject: ['apps/*/vitest.config.ts', 'apps/*/drizzle.config.ts'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
      globals: { ...globals.node },
    },
    plugins: { 'import-x': importX },
    // react-native ships Flow sources; cycles are only checked between our own files.
    settings: { 'import-x/ignore': ['node_modules'] },
    rules: {
      'import-x/no-cycle': ['error', { ignoreExternal: true }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { ignoreRestSiblings: true, argsIgnorePattern: '^_' },
      ],
    },
  },
  {
    // NestJS modules are empty classes carrying a @Module decorator; that is the framework idiom.
    files: ['apps/api/**/*.ts'],
    rules: { '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }] },
  },
  sizeLimits,
  {
    files: ['**/*.{js,mjs,cjs}'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    files: ['apps/mobile/**/*.{ts,tsx}', 'packages/ui/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    // Every visible string goes through t(). Tests and config files are exempt.
    files: ['apps/mobile/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    plugins: { i18next },
    rules: { 'i18next/no-literal-string': ['error', { mode: 'jsx-text-only' }] },
  },
  {
    // Metro loads its config as CommonJS.
    files: ['apps/mobile/metro.config.js'],
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    // Test files describe many cases in one block; the function size alarm is noise there.
    files: ['**/*.test.{ts,tsx}'],
    rules: { 'max-lines-per-function': 'off' },
  },
  {
    // Explicit size exceptions (§ code quality rules): files whose length is data, not logic.
    files: ['packages/ui/src/theme/palettes.ts'],
    rules: { 'size/max-lines-warn': 'off' },
  },
);
