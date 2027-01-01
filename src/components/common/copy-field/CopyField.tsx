'use client';

import type { JSX } from 'react';
import { Icon } from 'components/common/icon/Icon';
import { useCopy } from 'components/common/use-copy';
import { Button } from 'components/ui/button';
import { cn } from 'lib/cn';

interface CopyFieldProps {
  readonly value: string;
  readonly label: string;
}

const LABEL_CLASS =
  'col-start-1 row-start-1 inline-flex items-center justify-center gap-1 aria-hidden:opacity-0 motion-ok:transition-[opacity,translate]';

export const CopyField = ({ value, label }: CopyFieldProps): JSX.Element => {
  const { copyState, statusText, handleCopy } = useCopy(value);
  const isCopied = copyState === 'copied';

  return (
    <div className="flex items-center gap-2 rounded-lg border-[1.5px] border-fg bg-surface py-1 pr-1 pl-4">
      <span className="min-w-0 flex-1 font-mono text-mono wrap-anywhere select-all md:text-body-lg">
        {value}
      </span>
      <Button
        size="sm"
        className="rounded-md px-3"
        data-state={copyState}
        onClick={handleCopy}
      >
        {/* Both labels share one cell, so the swap never changes the button's width. */}
        <span className="grid">
          <span
            aria-hidden={isCopied}
            className={cn(LABEL_CLASS, 'aria-hidden:-translate-y-(--motion-settle)')}
          >
            <Icon>
              <rect
                x="8"
                y="8"
                width="12"
                height="12"
                rx="1"
              />
              <path d="M16 8V4H4v12h4" />
            </Icon>
            {copyState === 'error' ? 'Copy failed' : 'Copy'}
          </span>
          <span
            aria-hidden={!isCopied}
            className={cn(LABEL_CLASS, 'group/copied aria-hidden:translate-y-(--motion-settle)')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                pathLength="1"
                d="M4 12.5L9.5 18L20 6.5"
                className="[stroke-dasharray:1] group-aria-hidden/copied:[stroke-dashoffset:1] motion-ok:transition-[stroke-dashoffset] motion-ok:delay-(--duration-fast) motion-ok:ease-plot"
              />
            </svg>
            Copied
          </span>
        </span>
        <span className="sr-only"> {label}</span>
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
