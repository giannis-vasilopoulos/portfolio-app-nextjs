'use client';

import { useCallback, type JSX } from 'react';
import { useAgentView } from 'lib/agent/use-agent-view';

export const AgentViewButton = (): JSX.Element | null => {
  const { isAgentView, replotView } = useAgentView();
  const handleClick = useCallback(() => replotView(true), [replotView]);

  if (isAgentView) return null;

  return (
    <span className="contents group-has-data-status-page/shell:hidden">
      <button
        type="button"
        className="min-h-11 cursor-pointer underline"
        onClick={handleClick}
      >
        Agent View
      </button>
      <span aria-hidden="true">·</span>
    </span>
  );
};
