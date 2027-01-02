import type { JSX } from 'react';
import type { Workflow } from 'content-collections';
import { cn } from 'lib/cn';
import { RepoLink } from './RepoLink';
import { SETUPS, SPINE_CLASS } from './workflow-loop.constants';

interface StageDetailsProps {
  readonly stage: Workflow['loop']['stages'][number];
}

const termClass = 'font-mono text-mono-sm leading-6 font-normal text-fg-muted';

export const StageDetails = ({ stage }: StageDetailsProps): JSX.Element => (
  <div className="relative pt-1 pb-3.5 @4xl:pt-0.5">
    {/* Carries the line on behind the box; after Learn only the drawing's grey way back is left. */}
    <span
      className={cn(
        stage.id === 'learn'
          ? 'absolute hidden border-l-2 border-line-muted @4xl:block'
          : [SPINE_CLASS, 'left-5.5'],
        '-top-px bottom-0 @4xl:left-1/2',
      )}
    />
    <div className="relative border-[1.5px] border-title-block-border bg-title-block-bg px-3.5 pt-3.5 pb-2.5 text-body leading-6 @4xl:px-6 @4xl:pt-5 @4xl:pb-3.5">
      <dl className="grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-3 gap-y-2.5 @4xl:grid-cols-[4rem_minmax(0,1fr)]">
        <dt className={termClass}>What</dt>
        <dd>
          {'solo' in stage
            ? SETUPS.map(({ key, label }) => (
                <span key={key}>
                  <strong className="font-semibold">{label}:</strong> {stage[key].what}{' '}
                </span>
              ))
            : stage.what}
        </dd>
        <dt className={termClass}>Why</dt>
        <dd>{stage.why}</dd>
      </dl>
      <RepoLink path={`blob/master/${stage.file}`}>{stage.file} on GitHub</RepoLink>
    </div>
  </div>
);
