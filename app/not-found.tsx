import type { Metadata } from 'next';
import type { JSX } from 'react';
import { Icon } from 'components/common/icon/Icon';
import { MissingRouteFigure } from 'components/layout/missing-route-figure/MissingRouteFigure';
import { SiteLink } from 'components/layout/site-link/SiteLink';
import { SiteShell } from 'components/layout/site-shell/SiteShell';
import { StatusPage } from 'components/layout/status-page/StatusPage';

export const metadata: Metadata = { title: 'Page not found' };

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/#contact', label: 'Contact' },
] as const;
const figure = <MissingRouteFigure />;

// Outside `(site)`, so it brings the shell itself.
export default function NotFound(): JSX.Element {
  return (
    <SiteShell>
      <StatusPage
        caption="Fig. 404 — route not on the drawing"
        title="This page isn’t on the drawing."
        text="The link may be old, or I haven’t drawn this route yet. Start from one of these."
        figure={figure}
      >
        {LINKS.map(({ href, label }) => (
          <SiteLink
            key={href}
            href={href}
            className="flex min-h-11 items-center gap-1.5 text-body font-medium text-brand-ink underline [&_svg]:size-3.5"
          >
            {label}
            <Icon>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </Icon>
          </SiteLink>
        ))}
      </StatusPage>
    </SiteShell>
  );
}
