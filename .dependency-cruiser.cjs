/** Dependency rules: dependencies point inward (see docs/architecture/overview.md). */
module.exports = {
  forbidden: [
    {
      name: 'core-is-pure',
      comment: 'packages/core holds pure business rules: no UI, framework, DB or app imports.',
      severity: 'error',
      from: { path: '^packages/core/' },
      to: {
        path: [
          '(^|/)(node_modules/)?(react|react-native|react-dom|expo|expo-[^/]+|@expo/[^/]+|@nestjs/[^/]+|drizzle-orm|pg|@powersync/[^/]+)(/|$)',
          '^apps/',
          '^packages/(ui)/',
        ],
      },
    },
    {
      name: 'core-depends-only-on-contracts',
      severity: 'error',
      from: { path: '^packages/core/' },
      to: { path: '^packages/(?!core/|contracts/)' },
    },
    {
      name: 'contracts-imports-nothing-internal',
      severity: 'error',
      from: { path: '^packages/contracts/' },
      to: { path: ['^packages/(?!contracts/)', '^apps/'] },
    },
    {
      name: 'ui-knows-no-rules',
      comment: 'packages/ui is the design system: it must not know EchoDump rules or apps.',
      severity: 'error',
      from: { path: '^packages/ui/' },
      to: { path: ['^packages/(core|contracts)/', '^apps/'] },
    },
    {
      name: 'packages-never-import-apps',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/' },
    },
    {
      name: 'features-are-independent',
      comment: 'A feature never imports another feature; shared code goes to src/shared.',
      severity: 'error',
      from: { path: '^apps/mobile/src/features/([^/]+)/' },
      to: { path: '^apps/mobile/src/features/', pathNot: '^apps/mobile/src/features/$1/' },
    },
    {
      name: 'api-modules-use-exported-services',
      comment: 'API modules talk to each other only through the other module service.',
      severity: 'error',
      from: { path: '^apps/api/src/modules/([^/]+)/' },
      to: {
        path: '^apps/api/src/modules/[^/]+/.+\\.(repository|controller)\\.ts$',
        pathNot: '^apps/api/src/modules/$1/',
      },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    // node_modules must stay visible (doNotFollow only stops descending into it), otherwise
    // imports of react, expo or nestjs vanish before the rules above can see them.
    // apps/mobile/public holds third party files copied by postinstall (PowerSync workers).
    exclude: { path: ['(^|/)(dist|\\.expo|ios|android|coverage)/', '^apps/mobile/public/'] },
    tsPreCompilationDeps: true,
    combinedDependencies: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: ['.ts', '.tsx', '.js', '.mjs', '.cjs', '.json'],
    },
  },
};
