'use client';

import { lazy, ViewTransition, type JSX, type ReactNode } from 'react';
import { loadAgentViewPage } from 'components/signature/agent-view-page/load-agent-view-page';
import { REPLOT_TRANSITION, useAgentView } from 'lib/agent/use-agent-view';

interface ViewSheetProps {
  readonly children: ReactNode;
}

// No Suspense around it: the provider loads the code before it switches.
const AgentViewPage = lazy(loadAgentViewPage);

const HIDDEN_CLASSES =
  '[content-visibility:hidden] not-supports-[content-visibility:hidden]:hidden';

const UPDATE_CLASSES = { [REPLOT_TRANSITION]: 'auto', default: 'none' };

export const ViewSheet = ({ children }: ViewSheetProps): JSX.Element => {
  const { isAgentView } = useAgentView();

  return (
    <ViewTransition
      name="gv-sheet"
      default="none"
      update={UPDATE_CLASSES}
    >
      <div>
        {/* Not unmounted, for the JSON-LD tab; not `hidden`, which replays the page's animations. */}
        <div className={isAgentView ? HIDDEN_CLASSES : undefined}>{children}</div>
        {isAgentView && <AgentViewPage />}
      </div>
    </ViewTransition>
  );
};
