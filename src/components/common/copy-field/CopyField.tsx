'use client';

import { useCallback, useRef, useState, type JSX } from 'react';
import { Button } from 'components/ui/button';
import { cn } from 'cn';

type CopyState = 'idle' | 'copied' | 'error';

interface CopyFieldProps {
  readonly value: string;
  readonly label: string;
}

// gvc/03 CopyButton: the label switches for 2s, then resets; a polite live region announces it.
const RESET_DELAY_MS = 2000;
const LABEL_CLASS =
  'col-start-1 row-start-1 inline-flex items-center justify-center gap-1 aria-hidden:opacity-0 motion-ok:transition-[opacity,translate]';
const STATUS_TEXT = {
  idle: '',
  copied: 'Copied to clipboard',
  error: 'Copy failed. Select the text to copy it.',
} as const;

export const CopyField = ({ value, label }: CopyFieldProps): JSX.Element => {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const isCopied = copyState === 'copied';
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const handleClick = useCallback((): void => {
    // Inside then(), so a missing navigator.clipboard (insecure context) lands in the error state too.
    void Promise.resolve()
      .then(() => navigator.clipboard.writeText(value))
      .then(
        () => setCopyState('copied'),
        () => setCopyState('error'),
      )
      .finally(() => {
        clearTimeout(resetTimer.current);
        resetTimer.current = setTimeout(() => setCopyState('idle'), RESET_DELAY_MS);
      });
  }, [value]);

  return (
    <div className="flex items-center gap-2 rounded-lg border-[1.5px] border-fg bg-surface py-1 pr-1 pl-4">
      <span className="min-w-0 flex-1 font-mono text-mono wrap-anywhere select-all md:text-body-lg">
        {value}
      </span>
      <Button
        size="sm"
        className="rounded-md px-3"
        data-state={copyState}
        onClick={handleClick}
      >
        {/* Both labels share one cell, so the swap never changes the button's width. */}
        <span className="grid">
          <span
            aria-hidden={isCopied}
            className={cn(LABEL_CLASS, 'aria-hidden:-translate-y-(--motion-settle)')}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect
                x="8"
                y="8"
                width="12"
                height="12"
                rx="1"
              />
              <path d="M16 8V4H4v12h4" />
            </svg>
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
        {STATUS_TEXT[copyState]}
      </output>
    </div>
  );
};
