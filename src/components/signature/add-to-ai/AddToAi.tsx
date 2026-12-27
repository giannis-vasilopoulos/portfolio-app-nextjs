import type { JSX } from 'react';
import { CopySnippet } from 'components/common/copy-snippet/CopySnippet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/ui/tabs';
import { buildAiClients } from './add-to-ai.utils';

interface AddToAiProps {
  readonly mcpUrl: string;
}

export const AddToAi = ({ mcpUrl }: AddToAiProps): JSX.Element => {
  const clients = buildAiClients(mcpUrl);

  return (
    <section
      aria-labelledby="add-to-ai"
      className="min-w-0 border-[1.5px] border-title-block-border bg-title-block-bg"
    >
      <p className="flex justify-between border-b border-border px-3 py-2 font-mono text-mono-xs text-fg-muted">
        <span>SHEET · INSTALL</span>
        <span>{new URL(mcpUrl).pathname}</span>
      </p>
      <h3
        id="add-to-ai"
        className="px-3 pt-3 pb-1.5 text-heading-sm"
      >
        Add me to your AI
      </h3>
      <Tabs defaultValue={clients[0].name}>
        <TabsList
          aria-label="Client"
          className="border-b border-border px-1"
        >
          {clients.map(({ name }) => (
            <TabsTrigger
              key={name}
              value={name}
              className="max-md:px-2"
            >
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
        {clients.map(({ name, code, codeLabel, steps }) => (
          <TabsContent
            key={name}
            value={name}
            className="flex flex-col gap-3 p-3"
          >
            <CopySnippet
              code={code}
              label={codeLabel}
            />
            {steps.length > 0 && (
              <ol className="list-decimal pl-4.5 text-body-sm wrap-anywhere">
                {steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
};
