import type { JSX, ReactNode } from 'react';
import { Icon } from 'components/common/icon/Icon';
import { cn } from 'lib/cn';
import { REPO_URL } from 'lib/repo-url';

interface RepoLinkProps {
  readonly path: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export const RepoLink = ({ path, className, children }: RepoLinkProps): JSX.Element => (
  <a
    href={`${REPO_URL}/${path}`}
    className={cn(
      'inline-block py-2.75 font-medium text-brand-ink underline underline-offset-4 hover:decoration-2 [&>svg]:ml-1.5 [&>svg]:inline [&>svg]:size-3.25',
      className,
    )}
  >
    {children}
    <Icon>
      <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
    </Icon>
  </a>
);
