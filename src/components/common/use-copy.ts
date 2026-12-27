import { useRef, useState } from 'react';

export type CopyState = 'idle' | 'copied' | 'error';

interface CopyResult {
  readonly copyState: CopyState;
  readonly statusText: string;
  readonly handleCopy: () => void;
}

const RESET_DELAY_MS = 2000;
const STATUS_TEXT: Record<CopyState, string> = {
  idle: '',
  copied: 'Copied to clipboard',
  error: 'Copy failed. Select the text to copy it.',
};

export const useCopy = (value: string): CopyResult => {
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const handleCopy = (): void => {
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
  };

  return { copyState, statusText: STATUS_TEXT[copyState], handleCopy };
};
