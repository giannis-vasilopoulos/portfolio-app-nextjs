import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Unit and server integration tests live in __tests__/ next to the code (ADR-0007).
    // Stories are the UI integration tests; Playwright owns e2e/.
    include: ['**/__tests__/**/*.test.{ts,tsx}'],
  },
});
