import type { JSX, ReactNode } from 'react';

interface IconProps {
  readonly children: ReactNode;
}

export const Icon = ({ children }: IconProps): JSX.Element => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);
