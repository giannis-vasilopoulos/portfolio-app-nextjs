import { useCallback, type JSX } from 'react';
import { Button } from 'components/ui/button';
import type { McpTool } from './agent-view.types';

interface ToolRowProps {
  readonly tool: McpTool;
  readonly isRunning: boolean;
  readonly onCall: (name: string) => void;
}

export const ToolRow = ({
  tool: { name, description },
  isRunning,
  onCall,
}: ToolRowProps): JSX.Element => {
  // A guard, not `disabled`: that would drop keyboard focus mid-call.
  const handleClick = useCallback((): void => {
    if (!isRunning) onCall(name);
  }, [isRunning, name, onCall]);

  return (
    <li className="flex items-center justify-between gap-2 py-0.5 pr-2">
      <div className="min-w-0">
        <code className="font-mono text-mono font-medium">{name}</code>
        <p className="text-body-sm text-fg-muted">{description}</p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="border-border-strong px-3 font-mono text-mono-sm font-normal"
        aria-busy={isRunning}
        onClick={handleClick}
      >
        {isRunning ? 'Running…' : 'Call'}
        <span className="sr-only"> {name}</span>
      </Button>
    </li>
  );
};
