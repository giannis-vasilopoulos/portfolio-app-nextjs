import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import { CvMenu } from 'components/common/cv-menu/CvMenu';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { AgentToggle } from 'components/signature/agent-toggle/AgentToggle';
import { ViewMenu } from 'components/signature/view-menu/ViewMenu';
import { buttonVariants } from 'components/ui/button';
import { cn } from 'cn';
import { formatMonth } from 'lib/content/format-month';
import { REPO_URL } from 'lib/repo-url';
import { GitHubIcon } from './GitHubIcon';
import { SiteHeaderNav } from './SiteHeaderNav';
import { SiteMenu } from './SiteMenu';

type SiteHeaderProps = Readonly<Pick<Profile, 'cv'>>;

export const SiteHeader = ({ cv }: SiteHeaderProps): JSX.Element => (
  <>
    <a
      href="#main"
      className="fixed -top-20 left-3 z-(--z-toast) rounded-lg bg-fg px-4 py-3 text-bg focus:top-3"
    >
      Skip to content
    </a>
    {/* Its own transition name, or the M5 sweep paints the sheet over it. */}
    <header className="gv-header-condense sticky top-0 z-(--header-z) flex h-(--header-h) items-center justify-between gap-6 border-b border-transparent bg-header-bg pr-2 pl-5 [view-transition-name:gv-header] md:px-16">
      <SiteLink
        href="/"
        className="flex min-h-11 items-center gap-2 text-fg"
      >
        <span className="font-display text-xl font-extrabold tracking-[-0.04em] md:text-[1.375rem]">
          G.V.
        </span>
        <span className="sr-only">home</span>
        <span
          aria-hidden="true"
          className="hidden font-mono text-mono-sm font-normal text-fg-muted italic md:inline"
        >
          rev. 4
        </span>
      </SiteLink>
      <SiteHeaderNav />
      <div className="flex items-center gap-2">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Source on GitHub"
          className={cn(buttonVariants({ variant: 'ghost', size: 'icon-sm' }), 'max-md:hidden')}
        >
          <GitHubIcon />
        </a>
        <CvMenu
          size="sm"
          align="end"
          aria-label={`CV (PDF), updated ${formatMonth(cv.updated)}`}
          className="px-2 md:px-3"
        >
          CV
        </CvMenu>
        <ViewMenu className="group-has-data-status-page/shell:hidden md:hidden" />
        <SiteMenu />
        <AgentToggle className="group-has-data-status-page/shell:hidden max-md:hidden" />
      </div>
    </header>
  </>
);
