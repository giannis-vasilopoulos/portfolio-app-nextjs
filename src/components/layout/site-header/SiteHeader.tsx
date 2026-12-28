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
import { SiteHeaderNav } from './SiteHeaderNav';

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
    <header className="gv-header-condense sticky top-0 z-(--header-z) flex h-(--header-h) items-center justify-between gap-6 border-b border-transparent bg-header-bg px-5 [view-transition-name:gv-header] md:px-16 narrow:gap-3">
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
          {/* GitHub's own mark is a filled shape, so not the stroked `Icon`. */}
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="size-5"
          >
            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
          </svg>
        </a>
        <CvMenu
          size="sm"
          align="end"
          aria-label={`CV (PDF), updated ${formatMonth(cv.updated)}`}
          className="px-2 md:px-3"
        >
          CV
        </CvMenu>
        <ViewMenu className="md:hidden" />
        <AgentToggle className="max-md:hidden" />
      </div>
    </header>
  </>
);
