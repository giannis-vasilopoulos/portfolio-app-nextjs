'use client';

import { useEffect } from 'react';
import type { AgentTool } from 'lib/agent/tools';
import { registerWebMcpTools } from 'lib/webmcp';

interface WebMcpToolsProps {
  tools: readonly AgentTool[];
}

export const WebMcpTools = ({ tools }: WebMcpToolsProps): null => {
  useEffect(() => registerWebMcpTools(tools), [tools]);

  return null;
};
