import type { Preview } from '@storybook/nextjs-vite';
import { fontVariables } from 'styles/fonts';
import 'styles/design-system.css';
import { designKit } from './design-kit';

// The app puts the font variables on <html> (app/layout.tsx); stories need the same.
document.documentElement.classList.add(...fontVariables.split(' '));

const preview: Preview = {
  globalTypes: designKit.globalTypes,
  initialGlobals: designKit.initialGlobals,
  decorators: designKit.decorators,
  parameters: {
    viewport: designKit.viewport,
    docs: designKit.docs,
    // Every story is an integration test: an axe violation fails it (ADR-0007).
    a11y: { test: 'error' },
    options: {
      storySort: {
        order: ['Welcome', 'Design kit', 'Journeys', ['Overview'], 'Components', 'Pages'],
      },
    },
  },
};

export default preview;
