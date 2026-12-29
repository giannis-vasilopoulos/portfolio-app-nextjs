import { loadAgentViewPage } from 'components/signature/agent-view-page/load-agent-view-page';

// The first switch waits for this import, which can outlast `waitFor`'s 1000 ms on a busy machine.
export const preloadAgentViewPage = async (): Promise<void> => {
  await loadAgentViewPage();
};
