import {
  createMcpHandler,
  INVALID_REQUEST,
  McpServer,
  originValidationResponse,
  readRequestBody,
} from '@modelcontextprotocol/server';
import { profile } from 'content-collections';
import { getAgentTools } from 'lib/agent/tools';
import { getPublishedCaseStudies } from 'lib/content/case-studies';
import { siteUrl } from 'lib/site';

export const maxDuration = 10;

const MAX_BODY_BYTES = 32 * 1024;

const createServer = (): McpServer => {
  const server = new McpServer(
    { name: 'giannis-vasilopoulos-portfolio', version: '1.0.0' },
    { capabilities: { tools: { listChanged: false } } },
  );

  const tools = getAgentTools({ profile, caseStudies: getPublishedCaseStudies() });

  tools.forEach(({ name, title, description, result }) => {
    server.registerTool(
      name,
      { title, description, annotations: { readOnlyHint: true, openWorldHint: false } },
      () => ({
        content: [{ type: 'text', text: JSON.stringify(result) }],
        structuredContent: result,
      }),
    );
  });

  return server;
};

const handler = createMcpHandler(createServer, {
  maxRequestBodySize: MAX_BODY_BYTES,
  // The tool list never changes at runtime, so a subscription would only hold a function open.
  maxSubscriptions: 0,
});

// The SDK answers up to 100 batched calls per request for 2025 clients; one request is one call here.
const isBatch = async (request: Request): Promise<boolean> => {
  const body = await readRequestBody(request.clone(), MAX_BODY_BYTES);

  return !body.tooLarge && body.text.trimStart().startsWith('[');
};

// The Host header, not request.url: `next start` builds that URL from its own hostname.
const getOwnHostname = (request: Request): string =>
  URL.parse(`http://${request.headers.get('host') ?? ''}`)?.hostname ?? siteUrl.hostname;

export const POST = async (request: Request): Promise<Response> => {
  const forbidden = originValidationResponse(request, [siteUrl.hostname, getOwnHostname(request)]);

  if (forbidden) return forbidden;

  if (await isBatch(request)) {
    return Response.json(
      {
        jsonrpc: '2.0',
        error: { code: INVALID_REQUEST, message: 'Invalid Request: batches are not supported' },
        id: null,
      },
      { status: 400 },
    );
  }

  return handler.fetch(request);
};
