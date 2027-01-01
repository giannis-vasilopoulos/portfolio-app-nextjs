import type { JSX } from 'react';

interface ArrowMarkerProps {
  readonly id: string;
}

export const ArrowMarker = ({ id }: ArrowMarkerProps): JSX.Element => (
  <marker
    id={id}
    viewBox="0 0 10 10"
    refX="9"
    refY="5"
    markerWidth="7"
    markerHeight="7"
    orient="auto"
  >
    <path d="M0 1L9 5L0 9" />
  </marker>
);
