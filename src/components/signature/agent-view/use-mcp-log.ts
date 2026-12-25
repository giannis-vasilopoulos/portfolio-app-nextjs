import { useCallback, useEffect, useRef, useState } from 'react';
import type { Exchange, McpReply } from './agent-view.types';
import { createRequest, sendRequest } from './mcp-client';

interface McpLog {
  readonly exchanges: readonly Exchange[];
  readonly callTool: (name: string) => void;
}

export const useMcpLog = (): McpLog => {
  const [exchanges, setExchanges] = useState<readonly Exchange[]>([]);
  const lastId = useRef(0);

  const send = useCallback(
    async (method: string, toolName?: string): Promise<McpReply | undefined> => {
      lastId.current += 1;
      const request = createRequest({ id: lastId.current, method, toolName });
      setExchanges((current) => [...current, { request }]);

      const start = performance.now();
      const reply = await sendRequest(request).catch(() => undefined);
      const settled = { request, reply, ms: Math.round(performance.now() - start) };
      setExchanges((current) =>
        current.map((exchange) => (exchange.request === request ? settled : exchange)),
      );

      return reply;
    },
    [],
  );

  useEffect(() => {
    let isCurrent = true;

    const connect = async (): Promise<void> => {
      const reply = await send('server/discover');

      if (isCurrent && reply?.result) await send('tools/list');
    };
    void connect();

    // Strict Mode connects twice in dev; the log keeps only the second run.
    return () => {
      isCurrent = false;
      setExchanges([]);
    };
  }, [send]);

  const callTool = useCallback((name: string): void => void send('tools/call', name), [send]);

  return { exchanges, callTool };
};
