'use client';

import { useCallback, useState, type JSX } from 'react';
import { Icon } from 'components/common/icon/Icon';
import { VIEWS } from 'components/signature/views';
import { buttonVariants } from 'components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from 'components/ui/dropdown-menu';
import { cn } from 'lib/cn';
import { useAgentView } from 'lib/agent/use-agent-view';

interface ViewMenuProps {
  readonly className?: string;
}

// The desktop toggle, folded: its inked segment on the button, its outline around the rows.
export const ViewMenu = ({ className }: ViewMenuProps): JSX.Element => {
  const { isAgentView, replotView } = useAgentView();
  const [isAgentViewPick, setIsAgentViewPick] = useState<boolean>();
  const [human, agent] = VIEWS;
  const { label, icon } = isAgentView ? agent : human;

  // Switches once the menu is gone, or the M5 sweep would capture it half closed.
  const handleOpenChangeComplete = useCallback(
    (isOpen: boolean) => {
      if (isOpen || isAgentViewPick === undefined) return;

      setIsAgentViewPick(undefined);
      replotView(isAgentViewPick);
    },
    [isAgentViewPick, replotView],
  );

  return (
    // Not modal: a scroll lock would fight the header's scroll-driven condense.
    <DropdownMenu
      modal={false}
      onOpenChangeComplete={handleOpenChangeComplete}
    >
      <DropdownMenuTrigger
        aria-label={`View as: ${label}`}
        className={cn(
          buttonVariants({ variant: 'outline', size: 'sm' }),
          'gap-0.5 px-1',
          className,
        )}
      >
        <span className="flex size-7 items-center justify-center rounded-md bg-fg text-bg">
          <Icon>
            <path d={icon} />
          </Icon>
        </span>
        <Icon>
          <path d="M6 9l6 6 6-6" />
        </Icon>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="border-[1.5px] border-fg p-0.5"
      >
        <DropdownMenuRadioGroup
          value={isAgentViewPick ?? isAgentView}
          onValueChange={setIsAgentViewPick}
        >
          {VIEWS.map((view) => (
            <DropdownMenuRadioItem
              key={view.label}
              value={view.isAgentView}
              className="min-h-14 -outline-offset-4 outline-current data-checked:bg-fg data-checked:text-bg data-checked:data-highlighted:bg-fg"
            >
              <Icon>
                <path d={view.icon} />
              </Icon>
              <span className="flex flex-col">
                {view.label}
                <span className="text-caption text-current opacity-80">{view.caption}</span>
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
