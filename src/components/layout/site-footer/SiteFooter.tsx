import type { JSX } from 'react';
import Link from 'next/link';
import { cn } from 'cn';

const LINKS = [
  { href: '/about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
] as const;

const cellClasses = 'border border-border px-2 py-1.5 leading-[normal]';
const noteClasses = 'font-mono text-mono-sm font-normal text-fg-muted';

interface SiteFooterProps {
  readonly commitSha?: string;
}

export const SiteFooter = ({ commitSha }: SiteFooterProps): JSX.Element => {
  const titleBlock = [
    ['PROJECT', 'giannis-vasilopoulos.com'],
    ['REV', commitSha ? `4 · ${commitSha.slice(0, 7)}` : '4'],
    ['CHECKED', 'vitest · playwright · axe'],
  ] as const;

  return (
    <footer className="gap-6 px-5 pt-8 pb-10 md:gap-10 md:px-16 md:pt-10 md:pb-14 md:flex-row md:items-end md:justify-between border-border flex flex-col border-t">
      <div className="gap-3 flex flex-col">
        <span className="font-display font-extrabold text-[1.625rem] leading-[1.2] tracking-[-0.04em]">
          Giannis Vasilopoulos
        </span>
        <nav
          aria-label="Footer"
          className="gap-5 flex flex-wrap"
        >
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="min-h-11 text-body-sm text-fg flex items-center underline"
            >
              {label}
            </Link>
          ))}
        </nav>
        <p className={noteClasses}>
          Cookieless analytics via PostHog:{' '}
          <span className="whitespace-nowrap">no cookies, no storage</span>
        </p>
        <p className={noteClasses}>© {new Date().getFullYear()}</p>
      </div>
      <table className="font-mono text-mono-xs border-title-block-border bg-title-block-bg border-collapse border-[1.5px]">
        <tbody>
          {titleBlock.map(([label, value]) => (
            <tr key={label}>
              <th
                scope="row"
                className={cn(
                  cellClasses,
                  'text-fg-muted font-normal w-px text-left whitespace-nowrap',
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
