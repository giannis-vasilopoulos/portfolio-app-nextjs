'use client';

import type { JSX } from 'react';
import { usePathname } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/ui/tabs';
import { fetchMarkdown, readJsonLd } from './agent-view.utils';
import { McpTools } from './McpTools';
import { SourcePanel } from './SourcePanel';

// Each tab reads what an agent gets, so the panel never holds a copy of the content.
const SOURCES = [
  { label: 'Markdown', origin: 'Accept: text/markdown', load: fetchMarkdown },
  { label: 'JSON-LD', origin: '<script type="application/ld+json">', load: readJsonLd },
];

export const AgentView = (): JSX.Element => {
  const path = usePathname();

  return (
    <Tabs
      defaultValue="Markdown"
      className="min-w-0 border-[1.5px] border-title-block-border bg-title-block-bg"
    >
      <TabsList
        aria-label="Format"
        className="border-b border-border px-1.5 font-mono text-mono-sm font-normal"
      >
        {SOURCES.map(({ label }) => (
          <TabsTrigger
            key={label}
            value={label}
          >
            {label}
          </TabsTrigger>
        ))}
        <TabsTrigger value="MCP tools">MCP tools</TabsTrigger>
      </TabsList>
      {SOURCES.map((source) => (
        <TabsContent
          key={source.label}
          value={source.label}
        >
          {/* Keyed, so a new page starts from loading instead of the last page's text. */}
          <SourcePanel
            key={path}
            {...source}
            path={path}
          />
        </TabsContent>
      ))}
      <TabsContent value="MCP tools">
        <McpTools />
      </TabsContent>
    </Tabs>
  );
};
