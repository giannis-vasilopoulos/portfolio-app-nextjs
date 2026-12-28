'use client';

import {
  addTransitionType,
  startTransition,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type ReactNode,
} from 'react';
import { loadAgentViewPage } from 'components/signature/agent-view-page/load-agent-view-page';
import { AgentViewContext, REPLOT_TRANSITION } from 'lib/agent/use-agent-view';

interface AgentViewProviderProps {
  readonly children: ReactNode;
}

interface HumanScroll {
  readonly path: string;
  readonly top: number;
}

// Instant, because in-page scrolling is smooth by default.
const jumpTo = (top: number): void => window.scrollTo({ top, behavior: 'instant' });

export const AgentViewProvider = ({ children }: AgentViewProviderProps): JSX.Element => {
  const [isAgentView, setIsAgentView] = useState(false);
  const humanScrollRef = useRef<HumanScroll>(undefined);
  const switchCountRef = useRef(0);

  // Hiding the page shortens the document, so the browser loses its scroll position.
  useLayoutEffect(() => {
    if (!isAgentView) return undefined;

    jumpTo(0);

    return () => {
      const saved = humanScrollRef.current;
      // Browser Back can change the page while Agent View stays on.
      jumpTo(saved?.path === window.location.pathname ? saved.top : 0);
    };
  }, [isAgentView]);

  const value = useMemo(
    () => ({
      isAgentView,
      replotView: async (isNextAgentView: boolean) => {
        switchCountRef.current += 1;
        const switchCount = switchCountRef.current;

        if (isNextAgentView) {
          try {
            await loadAgentViewPage();
          } catch {
            // Offline, or a file gone after a deploy: the page stays as it is.
            return;
          }

          // A link was followed while the code was loading.
          if (switchCount !== switchCountRef.current) return;

          // Agent View can be picked again while it is on.
          if (!isAgentView) {
            humanScrollRef.current = { path: window.location.pathname, top: window.scrollY };
          }
        }

        startTransition(() => {
          addTransitionType(REPLOT_TRANSITION);
          setIsAgentView(isNextAgentView);
        });
      },
      showHumanView: () => {
        switchCountRef.current += 1;
        setIsAgentView(false);
      },
    }),
    [isAgentView],
  );

  return <AgentViewContext value={value}>{children}</AgentViewContext>;
};
