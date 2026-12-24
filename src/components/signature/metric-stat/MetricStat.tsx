import type { JSX } from 'react';

export interface MetricStatProps {
  readonly value: string;
  readonly label: string;
  readonly context?: string;
}

export const MetricStat = ({ value, label, context }: MetricStatProps): JSX.Element => (
  <div className="flex min-w-0 flex-col gap-1.5">
    <span
      aria-hidden="true"
      className="dim-line flex h-2.5 items-center border-x-[1.5px] border-line before:flex-1 before:border-t-[1.5px] before:border-line"
    />
    <span className="settle font-display text-display-md">{value}</span>
    <span className="text-body-sm">{label}</span>
    {context && <span className="font-mono text-mono-xs text-fg-muted">{context}</span>}
  </div>
);
