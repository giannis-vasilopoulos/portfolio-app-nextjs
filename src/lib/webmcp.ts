import type { Profile } from 'content-collections';
import { formatBio } from 'lib/content/profile-markdown';

export type WebMcpProfile = Pick<Profile, 'bio' | 'since' | 'links'>;

const NO_INPUT = { type: 'object', properties: {} } as const;

export const getWebMcpTools = (profile: WebMcpProfile): readonly ModelContextTool[] => [
  {
    name: 'get_portfolio_summary',
    description:
      "Retrieve a comprehensive summary of Giannis's professional portfolio, technical expertise, and core competencies",
    inputSchema: NO_INPUT,
    annotations: { readOnlyHint: true },
    execute: () => ({ summary: formatBio(profile) }),
  },
  {
    name: 'get_contact_links',
    description:
      'Access professional contact information and social media profiles for connecting with Giannis',
    inputSchema: NO_INPUT,
    annotations: { readOnlyHint: true },
    execute: () => profile.links,
  },
];

// Returns the unregister function; a no-op where the browser has no WebMCP.
export const registerWebMcpTools = (
  profile: WebMcpProfile,
  modelContext = globalThis.document?.modelContext,
): (() => void) => {
  if (!modelContext) return () => {};

  const controller = new AbortController();

  getWebMcpTools(profile).forEach((tool) => {
    // Progressive enhancement: a refusal, even a polyfill's sync throw, must not break the root layout.
    Promise.resolve()
      .then(() => modelContext.registerTool(tool, { signal: controller.signal }))
      .catch(() => {});
  });

  return () => controller.abort();
};
