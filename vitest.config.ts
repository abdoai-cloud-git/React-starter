import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      thresholds: {
        statements: 5,
        branches: 10,
        functions: 10,
        lines: 5,
      },
      exclude: [
        '**/*.d.ts',
        'vitest.config.ts',
        'vitest.setup.ts',
        'vite.config.ts',
        'coverage/**',
        'docs/**',
        'index.html',
        'types.ts',
      ],
    },
  },
});