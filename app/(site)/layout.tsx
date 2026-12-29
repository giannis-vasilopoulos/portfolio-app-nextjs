import type { JSX, ReactNode } from 'react';
import { SiteShell } from 'components/layout/site-shell/SiteShell';

export default function SiteLayout({ children }: { children: ReactNode }): JSX.Element {
  return <SiteShell>{children}</SiteShell>;
}
