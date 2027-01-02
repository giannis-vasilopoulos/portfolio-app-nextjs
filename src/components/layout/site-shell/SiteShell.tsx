import type { JSX, ReactNode } from 'react';
import { profile } from 'content-collections';
import { BackScroll } from 'components/layout/back-scroll/BackScroll';
import { SiteFooter } from 'components/layout/site-footer/SiteFooter';
import { SiteHeader } from 'components/layout/site-header/SiteHeader';
import { AgentViewProvider } from 'components/signature/agent-view-provider/AgentViewProvider';
import { ViewSheet } from 'components/signature/view-sheet/ViewSheet';

export const SiteShell = ({ children }: { readonly children: ReactNode }): JSX.Element => (
  <AgentViewProvider>
    <BackScroll />
    <div className="group/shell flex min-h-dvh flex-col bg-graph-paper">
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
