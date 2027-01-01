import type { JSX } from 'react';
import { cn } from 'lib/cn';

interface WireFrameProps {
  readonly direction: 'sent' | 'received';
  readonly label: string;
  readonly payload: object;
  readonly note?: string;
  readonly isError?: boolean;
}

export const WireFrame = ({
  direction,
  label,
  payload,
  note,
  isError = false,
}: WireFrameProps): JSX.Element => (
  <li>
    <details open={isError}>
      <summary
        className={cn(
          'grid min-h-11 cursor-pointer grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 px-2 hover:bg-title-block-bg',
          isError && 'text-danger-ink',
        )}
      >
        <span className="text-fg-muted">
          <span aria-hidden="true">{direction === 'sent' ? '→' : '←'}</span>
          <span className="sr-only">{direction}</span>
        </span>
        <span className="wrap-anywhere">{label}</span>
        <span className="text-fg-muted">{note}</span>
      </summary>
      <pre className="py-2 pr-2 pl-8 font-mono text-mono-xs leading-[1.6] wrap-anywhere whitespace-pre-wrap text-code-fg">
        <code>{JSON.stringify(payload, null, 2)}</code>
      </pre>
    </details>
  </li>
);
