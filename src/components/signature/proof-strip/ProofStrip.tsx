import type { JSX } from 'react';
import { MetricStat, type MetricStatProps } from 'components/signature/metric-stat/MetricStat';

interface ProofStripProps {
  readonly metrics: readonly MetricStatProps[];
}

export const ProofStrip = ({ metrics }: ProofStripProps): JSX.Element => (
  <ul
    aria-label="Proof"
    className="m-0 border-title-block-border p-0 md:grid-cols-4 grid list-none grid-cols-2 border-[1.5px]"
  >
    {metrics.map((metric) => (
      <li
        key={metric.label}
        className="border-border bg-surface p-3 md:p-5 border"
      >
        <MetricStat {...metric} />
      </li>
    ))}
  </ul>
);
