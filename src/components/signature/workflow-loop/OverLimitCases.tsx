import type { JSX } from 'react';
import type { Workflow } from 'content-collections';
import { RepoLink } from './RepoLink';

interface OverLimitCasesProps {
  readonly overLimit: Workflow['loop']['overLimit'];
}

export const OverLimitCases = ({
  overLimit: { title, cases, note },
}: OverLimitCasesProps): JSX.Element => (
  <div className="text-body-sm">
    <h4 className="mb-2.5 text-body leading-snug font-semibold">{title}</h4>
    <ul className="border-b border-border">
      {cases.map(({ label, pr }) => (
        <li
          key={label}
          className="flex min-h-11 items-center justify-between gap-3 border-t border-border"
        >
          <span className="py-2">{label}</span>
          {!!pr && (
            <RepoLink
              path={`pull/${pr}`}
              className="shrink-0 font-mono text-mono"
            >
              <span className="sr-only">Pull request </span>#{pr}
            </RepoLink>
          )}
        </li>
      ))}
    </ul>
    <p className="mt-3">{note}</p>
  </div>
);
