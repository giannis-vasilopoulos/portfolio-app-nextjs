import type { JSX } from 'react';

export const MissingRouteFigure = (): JSX.Element => (
  <figure className="flex min-w-0 flex-col gap-2">
    <svg
      viewBox="0 0 420 200"
      role="img"
      aria-label="Drawing: two connected nodes, You and This link, and a third node, 404, whose connection stops short."
      className="h-auto w-full max-w-130 fill-none stroke-line stroke-(length:--figure-stroke-width) [&_text]:stroke-none"
    >
      <path d="M20 70h110v56H20zM180 70h110v56H180zM130 98h50M290 98h32" />
      <path
        d="M330 70h80v56h-80z"
        className="stroke-[1.2] [stroke-dasharray:var(--figure-placeholder-dash)]"
      />
      <path
        d="M326 126v34h-36"
        className="stroke-line-muted stroke-(length:--figure-leader-width) [stroke-dasharray:var(--figure-leader-dash)]"
      />
      <g className="fill-fg text-[13px] font-semibold [text-anchor:middle]">
        <text
          x="75"
          y="102"
        >
          You
        </text>
        <text
          x="235"
          y="102"
        >
          This link
        </text>
      </g>
      <g className="fill-fg-muted font-mono text-[13px]">
        <text
          x="370"
          y="103"
          textAnchor="middle"
        >
          404
        </text>
        <text
          x="282"
          y="164"
          textAnchor="end"
          className="italic"
        >
          edge ends here — not drawn yet
        </text>
      </g>
    </svg>
    <figcaption className="border-t border-border pt-2">
      <span className="font-medium text-fg not-italic">Fig. 404 —</span> the edge that ends early
    </figcaption>
  </figure>
);
