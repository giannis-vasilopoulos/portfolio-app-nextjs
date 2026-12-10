import type { JSX } from 'react';

export interface MetricStatProps {
  readonly value: string;
  readonly label: string;
  readonly context?: string;
}

export const MetricStat = ({ value, label, context }: MetricStatProps): JSX.Element => (
  <div className="min-w-0 gap-1.5 flex flex-col">
    <span className="font-display text-display-md">{value}</span>
    <span className="text-body-sm">{label}</span>
    {context && <span className="font-mono text-mono-xs text-fg-muted">{context}</span>}
  </div>
);
