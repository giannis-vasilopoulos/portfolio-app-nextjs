'use client';

import type { JSX } from 'react';
import type { ErrorInfo } from 'next/error';
import { fontVariables } from 'styles/fonts';
import 'styles/design-system.css';
import { ErrorStatus } from 'components/layout/error-status/ErrorStatus';

// Replaces the root layout, and reads no profile data: that may be what failed.
export default function GlobalError({ error, retry }: ErrorInfo): JSX.Element {
  return (
    <html
      lang="en"
      className={fontVariables}
    >
      <body>
        <title>Something went wrong</title>
        <main className="min-h-dvh bg-graph-paper">
          <ErrorStatus
            error={error}
            onRetry={retry}
          />
        </main>
      </body>
    </html>
  );
}
