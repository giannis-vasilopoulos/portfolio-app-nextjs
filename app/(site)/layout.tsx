import type { JSX, ReactNode } from 'react';
import { SiteFooter } from 'components/layout/SiteFooter';
import { SiteHeader } from 'components/layout/SiteHeader';

export default function SiteLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="bg-graph-paper flex min-h-dvh flex-col">
      <SiteHeader />
      <main
        id="main"
        tabIndex={-1}
        className="flex-1"
      >
        {children}
      </main>
      <SiteFooter commitSha={process.env.VERCEL_GIT_COMMIT_SHA} />
    </div>
  );
}
