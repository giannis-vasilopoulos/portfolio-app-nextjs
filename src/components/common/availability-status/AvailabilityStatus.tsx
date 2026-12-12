import type { JSX } from 'react';

interface AvailabilityStatusProps {
  readonly roleType: string;
  readonly location: string;
  readonly from: string;
}

export const AvailabilityStatus = ({
  roleType,
  location,
  from,
}: AvailabilityStatusProps): JSX.Element => (
  <p className="gap-x-2 gap-y-1 font-mono text-mono flex flex-wrap items-center">
    <svg
      width="10"
      height="10"
      viewBox="0 0 12 12"
      aria-hidden="true"
    >
      <circle
        cx="6"
        cy="6"
        r="5"
        className="fill-status-online"
      />
    </svg>
    <span>
      Available · {roleType} roles from {from}
    </span>
    <span className="text-fg-muted">· {location}</span>
  </p>
);
