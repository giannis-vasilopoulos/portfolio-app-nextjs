'use client';

import type { JSX } from 'react';
import { Icon } from 'components/common/icon/Icon';
import { useCopy, type CopyState } from 'components/common/use-copy';
import { Button } from 'components/ui/button';

interface CopySnippetProps {
  readonly code: string;
  readonly label: string;
}

const ICON_PATHS: Record<CopyState, string> = {
  idle: 'M9 8h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM16 8V4H4v12h4',
  copied: 'M4 12.5L9.5 18L20 6.5',
  error: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M9 9l6 6M15 9l-6 6',
};

// gvc/08: the code wraps instead of scrolling, so all of it is readable at 320px.
export const CopySnippet = ({ code, label }: CopySnippetProps): JSX.Element => {
  const { copyState, statusText, handleCopy } = useCopy(code);

  return (
    <div className="flex items-start gap-2 rounded-md border border-border bg-code-bg py-2 pr-1.5 pl-3">
      <pre className="min-w-0 flex-1 self-center font-mono text-mono-sm leading-[1.6] font-normal wrap-anywhere whitespace-pre-wrap text-code-fg select-all">
        <code>{code}</code>
      </pre>
      <Button
        variant="ghost"
        size="icon-sm"
        className="rounded-md border-border bg-surface data-[state=copied]:text-success-ink data-[state=error]:border-danger data-[state=error]:text-danger-ink"
        data-state={copyState}
        aria-label={`Copy ${label}`}
        onClick={handleCopy}
      >
        <Icon>
          <path d={ICON_PATHS[copyState]} />
        </Icon>
      </Button>
      <output
        aria-live="polite"
        className="sr-only"
      >
        {statusText}
      </output>
    </div>
  );
};
