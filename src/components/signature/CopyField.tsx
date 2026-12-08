'use client';

import { useCallback, useRef, useState, type JSX } from 'react';
import { Button } from 'components/ui/button';

type CopyState = 'idle' | 'copied' | 'error';

interface CopyFieldProps {
  readonly value: string;
  readonly label: string;
}

// gvc/03 CopyButton: the label switches for 2s, then resets; a polite live region announces it.
const RESET_DELAY_MS = 2000;
const BUTTON_TEXT = { idle: 'Copy', copied: 'Copied', error: 'Copy failed' } as const;
const STATUS_TEXT = {
  idle: '',
  copied: 'Copied to clipboard',
  error: 'Copy failed. Select the text to copy it.',
} as const;

export const CopyField = ({ value, label }: CopyFieldProps): JSX.Element => {
  const [copyState, setCopyState] = useState<CopyState>('idle');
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
    <div className="gap-2 rounded-lg border-fg bg-surface py-1 pr-1 pl-4 flex items-center border-[1.5px]">
      <span className="min-w-0 font-mono text-body-lg flex-1 wrap-anywhere select-all">
        {value}
      </span>
      <Button
        size="sm"
        className="rounded-md px-3"
        data-state={copyState}
        onClick={handleClick}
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
        {BUTTON_TEXT[copyState]}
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
