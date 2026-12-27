import type { JSX } from 'react';
import { Section } from 'components/layout/section/Section';
import { AddToAi } from 'components/signature/add-to-ai/AddToAi';
import { AgentToggle } from 'components/signature/agent-toggle/AgentToggle';

interface AgentsSectionProps {
  readonly number: number;
  readonly mcpUrl: string;
}

export const AgentsSection = ({ number, mcpUrl }: AgentsSectionProps): JSX.Element => (
  <Section
    id="agents"
    number={number}
    title="This site talks to agents."
    lede="If you ask an AI about me, it should have the facts, not a guess. Switch to Agent to see what it reads here, or add my profile to your own AI and ask what you’d ask me in a first call."
    className="gap-6 border-y border-border bg-surface pt-12 text-pretty lg:grid lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-y-5 lg:[&>header]:col-span-5"
  >
    <div className="flex flex-col items-start gap-2 lg:col-span-5">
      <AgentToggle className="[&_[role=radio]]:px-3" />
      <p className="font-mono text-mono-sm font-normal text-fg-muted">
        Agent View on → read this page as data and try the MCP tools, nothing to install.
      </p>
    </div>
    <div className="lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1">
      <AddToAi mcpUrl={mcpUrl} />
    </div>
  </Section>
);
