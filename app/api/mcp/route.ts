// Stub until phase 5; server-card.json advertises this URL, and other methods get Next's automatic 405.
export const POST = (): Response => Response.json({ message: 'MCP server running' });
