import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Booting Nest with the AWS SDK on a cold cache, while turbo runs other suites in
    // parallel, can exceed the 10 s default and skip the whole HTTP suite.
    hookTimeout: 30_000,
  },
});
