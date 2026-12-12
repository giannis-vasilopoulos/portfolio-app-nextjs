'use client';

import { useEffect } from 'react';
import { registerWebMcpTools, type WebMcpProfile } from 'lib/webmcp';

interface WebMcpToolsProps {
  profile: WebMcpProfile;
}

export const WebMcpTools = ({ profile }: WebMcpToolsProps): null => {
  useEffect(() => registerWebMcpTools(profile), [profile]);

  return null;
};
