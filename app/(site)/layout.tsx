import type { JSX, ReactNode } from 'react';
import { profile } from 'content-collections';
import { SiteFooter } from 'components/layout/site-footer/SiteFooter';
import { SiteHeader } from 'components/layout/site-header/SiteHeader';

export default function SiteLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="flex min-h-dvh flex-col bg-graph-paper">
      <SiteHeader cv={profile.cv} />
      <main
        id="main"
        tabIndex={-1}
        className="flex-1"
      >
        {children}
      </main>
      <SiteFooter
        cv={profile.cv}
        commitSha={process.env.VERCEL_GIT_COMMIT_SHA}
      />
    </div>
  );
}
