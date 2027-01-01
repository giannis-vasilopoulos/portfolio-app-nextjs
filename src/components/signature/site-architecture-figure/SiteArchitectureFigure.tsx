import type { JSX } from 'react';
import { DESCRIPTION, EDGES, NODES, PARTS } from './site-architecture-figure.constants';

const ARROW_ID = 'site-architecture-arrow';

export const SiteArchitectureFigure = (): JSX.Element => (
  <figure className="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-surface p-4 md:p-10">
    <section
      aria-label="Fig. 1, scrolls sideways on small screens"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users scroll it with the arrow keys
      tabIndex={0}
      className="overflow-x-auto"
    >
      {/* As wide as the viewBox at least, so the text never gets smaller than 13px. */}
      <svg
        viewBox="0 0 712 444"
        role="img"
        aria-label={DESCRIPTION}
        className="mx-auto block h-auto w-full max-w-245 min-w-178 fill-none stroke-line stroke-(length:--figure-stroke-width) [&_text]:stroke-none"
      >
        <defs>
          <marker
            id={ARROW_ID}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 1L9 5L0 9" />
          </marker>
        </defs>
        {NODES.map(({ letter, name, detail, ...box }) => (
          <g key={letter}>
            <rect {...box} />
            <circle
              cx={box.x}
              cy={box.y}
              r="11"
              className="fill-surface"
            />
            <text
              x={box.x}
              y={box.y + 4.5}
              textAnchor="middle"
              className="fill-line font-mono text-[13px] font-medium"
            >
              {letter}
            </text>
            <text
              x={box.x + 18}
              y={box.y + 28}
              className="fill-fg text-[15px] font-semibold"
            >
              {name}
            </text>
            {detail && (
              <text
                x={box.x + 18}
                y={box.y + 48}
                className="fill-fg-muted font-mono text-[13px]"
              >
                {detail}
              </text>
            )}
          </g>
        ))}
        {PARTS.map(({ name, ...box }) => (
          <g key={name}>
            <rect
              {...box}
              className="[stroke-dasharray:var(--figure-placeholder-dash)]"
            />
            <text
              x={box.x + box.width / 2}
              y={box.y + box.height / 2 + 4.5}
              textAnchor="middle"
              className="fill-fg font-mono text-[13px] font-medium"
            >
              {name}
            </text>
          </g>
        ))}
        {EDGES.map(({ path, label, x, y }) => (
          <g key={path}>
            <path
              d={path}
              markerEnd={`url(#${ARROW_ID})`}
            />
            <text
              x={x}
              y={y}
              className="fill-fg-muted font-mono text-[13px] italic"
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
    </section>
    <figcaption className="border-t border-border pt-2">
      <span className="font-medium text-fg not-italic">Fig. 1 —</span> this site, drawn to scale.{' '}
      <span className="not-italic">Letters are referenced in the text below.</span>
    </figcaption>
  </figure>
);
