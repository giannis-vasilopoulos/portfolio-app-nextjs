import type { JSX } from 'react';
import { Icon } from 'components/common/icon/Icon';
import { HUMAN_ICON_PATH } from 'components/signature/views';

interface HumanCheckpointProps {
  readonly children: string;
}

export const HumanCheckpoint = ({ children }: HumanCheckpointProps): JSX.Element => (
  <span className="gv-reveal mt-3 mb-1 flex w-fit rotate-(--rotate-stamp) items-center gap-2.5 bg-fg py-2.25 pr-3.5 pl-2.5 text-bg @4xl:mt-4.5 @4xl:mb-0 @4xl:gap-3 @4xl:py-3 @4xl:pr-4.5 @4xl:pl-3">
    <span className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-bg text-fg @4xl:size-9 @4xl:[&>svg]:size-5.5">
      <Icon>
        <path d={HUMAN_ICON_PATH} />
      </Icon>
    </span>
    <span className="leading-tight font-semibold @4xl:text-[1.125rem]">
      <span className="block font-mono text-mono-sm font-normal uppercase">Human</span> {children}
    </span>
  </span>
);
