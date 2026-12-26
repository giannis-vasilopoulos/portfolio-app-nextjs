import { createContext, useContext } from 'react';

interface AgentViewState {
  readonly isAgentView: boolean;
  /** Animated switch, for the toggle and the banner. */
  readonly replotView: (isAgentView: boolean) => void;
  /** Instant switch, for links: their target has to be visible before the router scrolls to it. */
  readonly showHumanView: () => void;
}

// Marks the switch, so the sheet doesn't sweep on route changes, which are transitions too.
export const REPLOT_TRANSITION = 'replot';

export const AgentViewContext = createContext<AgentViewState>({
  isAgentView: false,
  replotView: () => undefined,
  showHumanView: () => undefined,
});

export const useAgentView = (): AgentViewState => useContext(AgentViewContext);
