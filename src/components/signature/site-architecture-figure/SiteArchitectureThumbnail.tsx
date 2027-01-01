import type { JSX } from 'react';
import { ArrowMarker } from './ArrowMarker';
import { EDGES, NODES, VIEW_BOX } from './site-architecture-figure.constants';

const ARROW_ID = 'site-architecture-thumbnail-arrow';

// Fig. 1 draws these as boxes inside "Agent surfaces", the only node without a detail.
const AGENT_FILES = '/api/mcp · /llms.txt · /cv.md';

// Fig. 1 for a card: names twice as large, so a phone can still show them. Decorative: the card's text says what the study is.
export const SiteArchitectureThumbnail = (): JSX.Element => (
  <div className="@container">
    <svg
      viewBox={VIEW_BOX}
      aria-hidden="true"
      className="block h-auto w-full fill-none stroke-line stroke-(length:--figure-stroke-width) [&_text]:stroke-none"
    >
      <defs>
        <ArrowMarker id={ARROW_ID} />
      </defs>
      {NODES.map(({ letter, name, detail = AGENT_FILES, x, y, width, height }) => (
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
            className="fill-fg text-[26px] font-semibold @md:-translate-y-3"
          >
            {name}
          </text>
          {/* Under 448px it would be about 9px or smaller. */}
          <text
            x={x + width / 2}
            y={y + height / 2 + 20}
            textAnchor="middle"
            className="hidden fill-fg-muted font-mono text-[15px] @md:block"
          >
            {detail}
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
  </div>
);
