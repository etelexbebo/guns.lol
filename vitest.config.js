import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['script.js'],
      exclude: ['tests/**', 'vitest.config.js', 'node_modules/**'],
      reporter: ['text', 'lcov'],
      reportsDirectory: './coverage'
    }
  }
});
