import type { JSX } from 'react';
import type { Workflow } from 'content-collections';
import { cn } from 'lib/cn';
import { HumanCheckpoint } from './HumanCheckpoint';
import { LoopRail } from './LoopRail';

interface LoopStageProps {
  readonly number: number;
  readonly stage: Workflow['loop']['stages'][number];
}

const SETUPS = [
  { key: 'solo', label: 'Solo', column: '@4xl:col-start-1' },
  { key: 'team', label: 'In a team', column: '@4xl:col-start-3' },
] as const;

const plateClass =
  '@4xl:row-start-1 @4xl:border-[1.5px] @4xl:border-line @4xl:bg-title-block-bg @4xl:px-4.5 @4xl:py-3.5';
const headingClass =
  'flex min-h-11 items-center font-display text-heading-md @4xl:min-h-0 @4xl:text-[1.5rem]';
const chipClass = 'border border-border-strong bg-title-block-bg px-2.5 py-1';

export const LoopStage = ({ number, stage }: LoopStageProps): JSX.Element => (
  <li
    className={cn(
      'relative pr-2 pb-4.5 pl-13 text-body leading-[1.45] @4xl:grid @4xl:min-h-28 @4xl:grid-cols-[minmax(0,1fr)_10rem_minmax(0,1fr)] @4xl:items-center @4xl:px-0 @4xl:py-0.75',
      stage.id === 'start' && '@4xl:min-h-41 @4xl:items-end',
      stage.id === 'ship' && '@4xl:min-h-50',
    )}
  >
    <LoopRail
      id={stage.id}
      number={number}
    />
    {'solo' in stage ? (
      <>
        <h3
          className={cn(
            headingClass,
            '@4xl:relative @4xl:col-start-2 @4xl:row-start-1 @4xl:justify-center',
            stage.id === 'start' ? '@4xl:top-9 @4xl:self-start' : '@4xl:top-4.75',
          )}
        >
          {stage.name}
        </h3>
        {SETUPS.map(({ key, label, column }) => (
          <div
            key={key}
            className={cn(
              'border-t border-border py-2 @4xl:my-2.75',
              stage.id === 'ship' && '@4xl:self-stretch',
              plateClass,
              column,
            )}
          >
            <strong className="font-semibold">{label}</strong>
            <p>{stage[key].what}</p>
            {stage[key].checkpoint && <HumanCheckpoint>{stage[key].checkpoint}</HumanCheckpoint>}
          </div>
        ))}
      </>
    ) : (
      <>
        <div className={cn(plateClass, '@4xl:col-start-1')}>
          <h3 className={headingClass}>{stage.name}</h3>
          <p>{stage.what}</p>
        </div>
        {stage.checkpoint && (
          <div className="@4xl:relative @4xl:col-start-3 @4xl:row-start-1 @4xl:before:absolute @4xl:before:top-1/2 @4xl:before:right-full @4xl:before:w-15 @4xl:before:border-t-[1.5px] @4xl:before:border-dotted @4xl:before:border-line-muted @4xl:[&>p]:mt-0">
            <HumanCheckpoint>{stage.checkpoint}</HumanCheckpoint>
          </div>
        )}
        {stage.limits && (
          <p className="flex flex-wrap gap-2 pt-2.5 text-body-sm @4xl:col-start-3 @4xl:row-start-1 @4xl:pt-0">
            <span className={chipClass}>
              <strong className="mr-1 font-semibold">Solo</strong> {stage.limits.solo}
            </span>
            <span className={chipClass}>
              <strong className="mr-1 font-semibold">Team</strong> {stage.limits.team}
            </span>
          </p>
        )}
      </>
    )}
  </li>
);
