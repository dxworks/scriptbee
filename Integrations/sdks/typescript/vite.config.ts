import { defineConfig } from 'vite-plus';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },

  lint: {
    ignorePatterns: ['dist/**', 'node_modules/**'],
  },
});
