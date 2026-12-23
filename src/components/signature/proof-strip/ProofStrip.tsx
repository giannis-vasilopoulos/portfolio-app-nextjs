'use client';

import type { JSX } from 'react';
import { MetricStat, type MetricStatProps } from 'components/signature/metric-stat/MetricStat';
import { trackSeen } from './track-seen';

interface ProofStripProps {
  readonly metrics: readonly MetricStatProps[];
}

export const ProofStrip = ({ metrics }: ProofStripProps): JSX.Element => (
  <ul
    ref={trackSeen}
    aria-label="Proof"
    className="m-0 grid list-none grid-cols-2 border-[1.5px] border-title-block-border p-0 md:grid-cols-4"
  >
    {metrics.map((metric) => (
      <li
        key={metric.label}
        className="gv-measure border border-border bg-surface p-3 md:p-5"
      >
        <MetricStat {...metric} />
      </li>
    ))}
  </ul>
);
