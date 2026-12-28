'use client';

import type { JSX } from 'react';
import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import { Icon } from 'components/common/icon/Icon';
import { cn } from 'cn';
import { useAgentView } from 'lib/agent/use-agent-view';
import { AGENT_ICON_PATH, HUMAN_ICON_PATH } from 'components/signature/view-icons';

const VIEWS = [
  { label: 'Human', isAgentView: false, icon: HUMAN_ICON_PATH },
  { label: 'Agent', isAgentView: true, icon: AGENT_ICON_PATH },
] as const;

interface AgentToggleProps {
  readonly className?: string;
}

export const AgentToggle = ({ className }: AgentToggleProps): JSX.Element => {
  const { isAgentView, replotView } = useAgentView();

  return (
    <RadioGroup
      aria-label="View as"
      value={isAgentView}
      onValueChange={replotView}
      className={cn('inline-flex rounded-lg border-[1.5px] border-fg p-0.5', className)}
    >
      {VIEWS.map(({ label, isAgentView: isAgentOption, icon }) => (
        <Radio.Root
          key={label}
          value={isAgentOption}
          className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-md px-2 text-label text-fg select-none data-checked:bg-fg data-checked:text-bg forced-colors:data-checked:underline [&_svg]:size-3.5"
        >
          <Icon>
            <path d={icon} />
          </Icon>
          {label}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
};
