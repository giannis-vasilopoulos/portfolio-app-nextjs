import type { JSX, ReactNode } from 'react';
import { profile } from 'content-collections';
import { SiteFooter } from 'components/layout/site-footer/SiteFooter';
import { SiteHeader } from 'components/layout/site-header/SiteHeader';
import { AgentViewProvider } from 'components/signature/agent-view-provider/AgentViewProvider';
import { ViewSheet } from 'components/signature/view-sheet/ViewSheet';

export default function SiteLayout({ children }: { children: ReactNode }): JSX.Element {
  return (
    <AgentViewProvider>
      <div className="flex min-h-dvh flex-col bg-graph-paper">
        <SiteHeader cv={profile.cv} />
        <main
          id="main"
          tabIndex={-1}
          className="flex-1"
        >
          <ViewSheet>{children}</ViewSheet>
        </main>
        <SiteFooter
          cv={profile.cv}
          commitSha={process.env.VERCEL_GIT_COMMIT_SHA}
        />
      </div>
    </AgentViewProvider>
  );
}
