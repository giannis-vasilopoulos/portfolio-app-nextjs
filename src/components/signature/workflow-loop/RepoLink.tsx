import type { JSX, ReactNode } from 'react';
import { Icon } from 'components/common/icon/Icon';
import { REPO_URL } from 'lib/repo-url';

interface RepoLinkProps {
  readonly path: string;
  readonly children: ReactNode;
}

export const RepoLink = ({ path, children }: RepoLinkProps): JSX.Element => (
  <a
    href={`${REPO_URL}/${path}`}
    className="mt-2.5 inline-block py-2.75 text-body-sm font-medium wrap-anywhere text-brand-ink underline underline-offset-4 hover:decoration-2 [&>svg]:ml-1.5 [&>svg]:inline [&>svg]:size-3.25"
  >
    {children}
    <Icon>
      <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
    </Icon>
  </a>
);
