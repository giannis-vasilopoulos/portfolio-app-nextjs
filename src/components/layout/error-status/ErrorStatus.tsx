'use client';

import type { JSX } from 'react';
import { cn } from 'lib/cn';
import { StatusPage } from 'components/layout/status-page/StatusPage';
import { Button, buttonVariants } from 'components/ui/button';

interface ErrorStatusProps {
  readonly error: unknown;
  readonly onRetry: () => void;
}

const getDigest = (error: unknown): string | undefined =>
  error instanceof Error && 'digest' in error ? String(error.digest) : undefined;

// Shows the digest, never `error.message`: a client error's message reaches the browser as is.
export const ErrorStatus = ({ error, onRetry }: ErrorStatusProps): JSX.Element => {
  const digest = getDigest(error);

  return (
    <div role="alert">
      <StatusPage
        caption="Fig. error — drawing interrupted"
        title="This page didn’t finish drawing."
        text="Something broke on my side, not yours. Try again, or start over from Home."
      >
        <Button onClick={onRetry}>Try again</Button>
        {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- a client link to the same path keeps the error on screen */}
        <a
          href="/"
          // cn drops the base border-transparent, which the outline border would otherwise lose to.
          className={cn(buttonVariants({ variant: 'outline' }))}
        >
          Home
        </a>
        {digest && <p className="w-full font-mono text-mono text-fg-muted">Error ID: {digest}</p>}
      </StatusPage>
    </div>
  );
};
