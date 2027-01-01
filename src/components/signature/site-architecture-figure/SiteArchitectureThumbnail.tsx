import type { JSX } from 'react';
import { ArrowMarker } from './ArrowMarker';
import { EDGES, NODES, VIEW_BOX } from './site-architecture-figure.constants';

const ARROW_ID = 'site-architecture-thumbnail-arrow';

// Fig. 1 for a card: names only, twice as large, so a phone can still show them. Decorative: the card's text says what the study is.
export const SiteArchitectureThumbnail = (): JSX.Element => (
  <svg
    viewBox={VIEW_BOX}
    aria-hidden="true"
    className="block h-auto w-full fill-none stroke-line stroke-(length:--figure-stroke-width)"
  >
    <defs>
      <ArrowMarker id={ARROW_ID} />
    </defs>
    {NODES.map(({ letter, name, x, y, width, height }) => (
      <g key={letter}>
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
        />
        <text
          x={x + width / 2}
          y={y + height / 2 + 9}
          textAnchor="middle"
          className="fill-fg stroke-none text-[26px] font-semibold"
        >
          {name}
        </text>
      </g>
    ))}
    {EDGES.map(({ path }) => (
      <path
        key={path}
        d={path}
        markerEnd={`url(#${ARROW_ID})`}
      />
    ))}
  </svg>
);
