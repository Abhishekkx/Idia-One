import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    fileParallelism: false,
    hookTimeout: 120000,
    testTimeout: 20000,
    env: { NODE_ENV: 'test', JWT_SECRET: 'test-secret' },
  },
});
