'use client';

import type { JSX } from 'react';
import type { ErrorInfo } from 'next/error';
import { ErrorStatus } from 'components/layout/error-status/ErrorStatus';

export default function SiteError({ error, retry }: ErrorInfo): JSX.Element {
  return (
    <ErrorStatus
      error={error}
      onRetry={retry}
    />
  );
}
