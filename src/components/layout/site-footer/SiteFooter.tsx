import type { JSX } from 'react';
import type { Profile } from 'content-collections';
import { CvMenu } from 'components/common/cv-menu/CvMenu';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { cn } from 'cn';
import { formatMonth } from 'lib/content/format-month';
import { REPO_URL } from 'lib/repo-url';
import { AgentViewButton } from './AgentViewButton';

const LINKS = [
  { href: '/about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
  {
    href: REPO_URL,
    label: 'Source on GitHub',
    target: '_blank',
    rel: 'noopener noreferrer',
  },
] as const;

const cellClasses = 'border border-border px-2 py-1.5 leading-[normal]';
const noteClasses = 'font-mono text-mono-sm font-normal text-fg-muted';
// Server component, so the year is fixed per build either way; module scope keeps render pure.
const YEAR = new Date().getFullYear();

interface SiteFooterProps {
  readonly cv: Profile['cv'];
  readonly commitSha?: string;
}

export const SiteFooter = ({ cv, commitSha }: SiteFooterProps): JSX.Element => {
  const titleBlock = [
    ['PROJECT', 'giannis-vasilopoulos.com'],
    ['REV', commitSha ? `4 · ${commitSha.slice(0, 7)}` : '4'],
    ['READ BY', 'humans · agents — /llms.txt · /api/mcp'],
    ['CHECKED', 'vitest · playwright · axe'],
  ] as const;

  return (
    <footer className="flex flex-col gap-6 border-t border-border px-5 pt-8 pb-10 md:flex-row md:items-end md:justify-between md:gap-10 md:px-16 md:pt-10 md:pb-14">
      <div className="flex flex-col gap-3">
        <span className="font-display text-[1.625rem] leading-[1.2] font-extrabold tracking-[-0.04em]">
          Giannis Vasilopoulos
        </span>
        <nav
          aria-label="Footer"
          className="flex flex-wrap gap-5"
        >
          {LINKS.map(({ label, ...link }) => (
            <SiteLink
              key={link.href}
              {...link}
              className="flex min-h-11 items-center text-body-sm text-fg underline"
            >
              {label}
            </SiteLink>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-2">
          <CvMenu
            size="sm"
            className="px-3"
          />
          <span className={noteClasses}>Updated {formatMonth(cv.updated)}</span>
        </div>
        <p className={noteClasses}>
          Cookieless analytics via PostHog:{' '}
          <span className="whitespace-nowrap">no cookies, no storage</span>
        </p>
        <p className={`flex items-center gap-3 ${noteClasses}`}>
          <AgentViewButton />
          <span>© {YEAR}</span>
        </p>
      </div>
      <table className="border-collapse border-[1.5px] border-title-block-border bg-title-block-bg font-mono text-mono-xs">
        <tbody>
          {titleBlock.map(([label, value]) => (
            <tr key={label}>
              <th
                scope="row"
                className={cn(
                  cellClasses,
                  'w-px text-left font-normal whitespace-nowrap text-fg-muted',
                )}
              >
                {label}
              </th>
              <td className={cellClasses}>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </footer>
  );
};
