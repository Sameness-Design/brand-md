import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/*/test/**/*.test.ts', 'tests/**/*.test.ts'],
    environment: 'node',
  },
  resolve: {
    alias: {
      '@sameness/brand-context-schema': new URL('./packages/schema/src/index.ts', import.meta.url).pathname,
      '@sameness/brand-context-core': new URL('./packages/core/src/index.ts', import.meta.url).pathname,
    },
  },
});
