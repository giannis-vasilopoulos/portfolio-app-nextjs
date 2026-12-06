import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { tsconfigPaths: true },
        test: {
          name: 'unit',
          include: ['**/__tests__/**/*.test.{ts,tsx}'],
        },
      },
      {
        // Stories as tests: each renders in Chromium and runs its play function and axe.
        plugins: [
          storybookTest({
            configDir: fileURLToPath(new URL('.storybook', import.meta.url)),
            storybookScript: 'pnpm storybook',
          }),
        ],
        // shortcut: Rolldown inlines prod `jsxDEV = void 0` into Emotion's runtime, crashing stories; drop with Emotion (phase 4).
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
