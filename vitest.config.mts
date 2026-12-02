import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          // Unit and server integration tests live in __tests__/ next to the code (ADR-0007).
          // Playwright owns e2e/.
          include: ['**/__tests__/**/*.test.{ts,tsx}'],
        },
      },
      {
        // Stories are the UI integration tests: each one renders in Chromium, runs its play
        // function and axe.
        plugins: [
          storybookTest({
            configDir: fileURLToPath(new URL('.storybook', import.meta.url)),
            storybookScript: 'pnpm storybook --no-open',
          }),
        ],
        // shortcut: Rolldown inlines React's production `jsxDEV = void 0` into the pre-bundled
        // Emotion JSX runtime (on because next.config has compiler.emotion), so every story
        // crashes. Drop this when the legacy Emotion code is deleted (roadmap phase 4).
        optimizeDeps: { rolldownOptions: { optimization: { inlineConst: false } } },
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
