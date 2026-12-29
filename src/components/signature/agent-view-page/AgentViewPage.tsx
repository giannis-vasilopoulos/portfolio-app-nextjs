'use client';

import { useCallback, type JSX } from 'react';
import { usePathname } from 'next/navigation';
import { Icon } from 'components/common/icon/Icon';
import { AgentView } from 'components/signature/agent-view/AgentView';
import { Button } from 'components/ui/button';
import { useAgentView } from 'lib/agent/use-agent-view';
import { AGENT_ICON_PATH, HUMAN_ICON_PATH } from 'components/signature/views';

// The header's own controls keep focus; every other entry point is hidden by now, or far down the page.
const focusHeading = (heading: HTMLHeadingElement | null): void => {
  if (!document.activeElement?.closest('header')) heading?.focus({ preventScroll: true });
};

export const AgentViewPage = (): JSX.Element => {
  const path = usePathname();
  const { replotView } = useAgentView();
  const pageName = path === '/' ? 'Home' : path;

  const handleBack = useCallback(() => {
    // The button goes away with this view, so focus moves to what stays.
    document.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true });
    replotView(false);
  }, [replotView]);

  return (
    <div className="flex min-h-lvh flex-col gap-5 px-5 pt-6 pb-12 md:px-16 md:pt-12 md:pb-24">
      <h1
        ref={focusHeading}
        tabIndex={-1}
        className="sr-only"
      >
        {pageName} — Agent View
      </h1>
      <p className="font-mono text-mono text-fg-muted">§ {pageName} · Agent View on</p>
      <div className="flex flex-col items-start justify-between gap-3 border-[1.5px] border-fg bg-surface px-4 py-3 md:flex-row md:items-center">
        <output className="flex items-center gap-2 text-body-sm [&_svg]:size-4.5 [&_svg]:shrink-0">
          <Icon>
            <path d={AGENT_ICON_PATH} />
          </Icon>
          <span>
            <strong>Agent View</strong> — this is what tools read on{' '}
            <code className="font-mono">{path}</code>.
          </span>
        </output>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 px-3"
          onClick={handleBack}
        >
          <Icon>
            <path d={HUMAN_ICON_PATH} />
          </Icon>
          Back to Human view
        </Button>
      </div>
      <AgentView />
    </div>
  );
};
