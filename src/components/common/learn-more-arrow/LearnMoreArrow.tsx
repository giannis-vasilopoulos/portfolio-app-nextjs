import type { JSX } from 'react';

// Needs `gv-arrow` on the link or card around it, which grows the shaft on hover and focus.
export const LearnMoreArrow = (): JSX.Element => (
  <svg
    viewBox="0 0 18 14"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
    className="h-[0.875em] overflow-visible"
  >
    <path
      className="arrow-shaft"
      d="M2 7H15"
    />
    <path
      className="arrow-head"
      d="M10 2l5 5-5 5"
    />
  </svg>
);
