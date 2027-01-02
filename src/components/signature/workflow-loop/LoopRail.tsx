import type { JSX } from 'react';
import type { Workflow } from 'content-collections';
import { cn } from 'lib/cn';
import { SPINE_CLASS } from './workflow-loop.constants';

interface LoopRailProps {
  readonly id: Workflow['loop']['stages'][number]['id'];
  readonly number: number;
}

const SPLIT = { edge: '-top-px', path: 'M80 0V12Q80 58 34 58H0M80 0V12Q80 58 126 58H160' };
const JOIN = { edge: 'bottom-0', path: 'M0 2H34Q80 2 80 48V60M160 2H126Q80 2 80 48V60' };
const BRANCHES: Partial<Record<LoopRailProps['id'], readonly (typeof JOIN)[]>> = {
  start: [JOIN],
  ship: [SPLIT, JOIN],
};

// Empty boxes, not one drawing, so they stretch with each stage's text; the 1px overlap hides seams at 125-175% scale.
export const LoopRail = ({ id, number }: LoopRailProps): JSX.Element => {
  const branches = BRANCHES[id];

  return (
    <span className="absolute inset-y-0 left-0 w-11 @4xl:left-1/2 @4xl:w-40 @4xl:-translate-x-1/2">
      <span
        className={cn(
          SPINE_CLASS,
          'left-1/2',
          id === 'start' ? 'top-11' : '-top-px',
          id === 'learn' ? 'h-5.5 @4xl:h-1/2' : 'bottom-0',
          branches && '@4xl:hidden',
        )}
      />
      {id === 'learn' && (
        <span className="absolute bottom-0 left-1/2 hidden h-1/2 border-l-2 border-line-muted @4xl:block" />
      )}
      {branches ? (
        // In the list the branches don't fit side by side, so the rail opens into a loop.
        <span className="absolute top-14.5 bottom-6.5 left-1/2 w-4.5 -translate-x-1/2 rounded-full border-[2.5px] border-line bg-surface @4xl:hidden" />
      ) : (
        <span className="absolute top-1/2 left-0 hidden w-16 border-t-[1.5px] border-line @4xl:block" />
      )}
      {branches?.map(({ edge, path }) => (
        <svg
          key={edge}
          aria-hidden="true"
          viewBox="0 0 160 60"
          className={cn(
            'gv-spine absolute left-0 hidden h-15 w-40 fill-none stroke-line stroke-3 @4xl:block',
            edge,
          )}
        >
          <path d={path} />
        </svg>
      ))}
      <span
        className={cn(
          'absolute top-1.75 left-1/2 flex size-7.5 -translate-x-1/2 items-center justify-center rounded-full border-2 border-line bg-surface font-mono text-mono font-medium @4xl:size-8.5 @4xl:text-[1rem]',
          id === 'start' ? '@4xl:top-0' : '@4xl:top-1/2 @4xl:-translate-y-1/2',
          id === 'ship' && '@4xl:-mt-3.75',
        )}
      >
        {number}
      </span>
    </span>
  );
};
