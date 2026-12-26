import type { ComponentType } from 'react';

// Split from the site's code: it loads on the first switch to Agent View.
export const loadAgentViewPage = async (): Promise<{ default: ComponentType }> => {
  const page = await import('./AgentViewPage');

  return { default: page.AgentViewPage };
};
