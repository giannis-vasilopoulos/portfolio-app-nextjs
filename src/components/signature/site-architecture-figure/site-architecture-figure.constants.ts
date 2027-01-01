interface FigureNode {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

interface LetteredNode extends FigureNode {
  readonly letter: string;
  readonly detail?: string;
}

interface FigureEdge {
  readonly path: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}

export const VIEW_BOX = '0 0 712 444';

// The case study's text refers to these letters.
export const NODES: readonly LetteredNode[] = [
  {
    letter: 'A',
    name: 'Browser',
    detail: 'people, recruiters',
    x: 20,
    y: 24,
    width: 220,
    height: 64,
  },
  {
    letter: 'B',
    name: 'Next.js App Router',
    detail: 'React Server Components',
    x: 20,
    y: 152,
    width: 380,
    height: 128,
  },
  {
    letter: 'C',
    name: 'Content',
    detail: 'MDX, YAML, zod',
    x: 488,
    y: 152,
    width: 212,
    height: 64,
  },
  { letter: 'D', name: 'Agent surfaces', x: 20, y: 336, width: 380, height: 96 },
  {
    letter: 'E',
    name: 'WebMCP',
    detail: 'document.modelContext',
    x: 488,
    y: 24,
    width: 212,
    height: 64,
  },
  {
    letter: 'F',
    name: 'AI clients',
    detail: 'assistants, crawlers',
    x: 488,
    y: 352,
    width: 212,
    height: 64,
  },
];

export const PARTS: readonly FigureNode[] = [
  { name: 'pages (RSC)', x: 36, y: 220, width: 168, height: 44 },
  { name: 'route handlers', x: 216, y: 220, width: 168, height: 44 },
  { name: '/api/mcp', x: 36, y: 376, width: 108, height: 40 },
  { name: '/llms.txt', x: 156, y: 376, width: 108, height: 40 },
  { name: '/cv.md', x: 276, y: 376, width: 108, height: 40 },
];

export const EDGES: readonly FigureEdge[] = [
  { path: 'M120 152V92', label: 'prerendered HTML', x: 132, y: 125 },
  { path: 'M240 56H484', label: 'registers tools', x: 303, y: 46 },
  { path: 'M488 194H404', label: 'at build', x: 415, y: 184 },
  { path: 'M300 280V332', label: 'text and JSON', x: 312, y: 312 },
  { path: 'M488 384H404', label: 'read', x: 430, y: 374 },
];

// Read out instead of the drawing: keep it in step with the data above.
export const DESCRIPTION =
  'Architecture of this site. The Next.js App Router (B) has two parts: pages, built with React Server Components, and route handlers. It reads the content (C), MDX and YAML files checked by zod, when the site builds. The browser (A) gets the pages as prerendered HTML, and the open page registers its tools through WebMCP (E), at document.modelContext. The route handlers serve the agent surfaces (D) as text and JSON: /api/mcp, /llms.txt and /cv.md. AI clients (F), such as assistants and crawlers, read those directly.';
