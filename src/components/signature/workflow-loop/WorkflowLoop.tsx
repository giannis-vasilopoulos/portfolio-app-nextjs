import type { JSX } from 'react';
import type { Workflow } from 'content-collections';
import { LoopStage } from './LoopStage';
import { OverLimitCases } from './OverLimitCases';
import { StageDetails } from './StageDetails';

interface WorkflowLoopProps {
  readonly loop: Pick<Workflow['loop'], 'stages' | 'returnLine' | 'overLimit'>;
}

export const WorkflowLoop = ({
  loop: { stages, returnLine, overLimit },
}: WorkflowLoopProps): JSX.Element => (
  <figure className="@container flex flex-col gap-6 md:gap-8">
    <div className="relative border border-border bg-surface pt-3 pr-3 pl-4 @4xl:px-18 @4xl:pt-10">
      {/* The way back from Learn to Start: along the left edge in the list, along the right in the drawing. */}
      <span className="absolute top-8.5 bottom-6.5 left-1.75 w-3 border-2 border-r-0 border-line-muted @4xl:top-14 @4xl:right-7 @4xl:bottom-7 @4xl:left-1/2 @4xl:w-auto @4xl:border-r-2 @4xl:border-l-0" />
      <span className="absolute top-7.5 left-2.5 size-2.5 rotate-45 border-t-2 border-r-2 border-line-muted @4xl:top-13 @4xl:left-[calc(50%+1.25rem)] @4xl:-rotate-135" />
      <ol className="@4xl:pb-7">
        {stages.map((stage, index) => (
          <li key={stage.id}>
            <h3 className="sr-only">{stage.name}</h3>
            <details className="group">
              <LoopStage
                number={index + 1}
                stage={stage}
              />
              <StageDetails stage={stage}>
                {stage.id === 'slice' && <OverLimitCases overLimit={overLimit} />}
              </StageDetails>
            </details>
          </li>
        ))}
      </ol>
      <p className="relative pb-3.5 pl-2.5 text-body italic @4xl:absolute @4xl:right-18 @4xl:bottom-4 @4xl:bg-surface @4xl:px-3 @4xl:py-0">
        {returnLine}
      </p>
    </div>
    <figcaption className="font-medium text-fg not-italic">Fig. W</figcaption>
  </figure>
);
