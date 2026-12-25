export const fetchMarkdown = async (path: string): Promise<string> => {
  const response = await fetch(path, { headers: { Accept: 'text/markdown' } });
  const isMarkdown = response.headers.get('content-type')?.startsWith('text/markdown');

  // A page without a markdown version answers 200 with its HTML.
  if (!response.ok || !isMarkdown) throw new Error(`No markdown at ${path}`);

  return response.text();
};

export const readJsonLd = async (): Promise<string> => {
  const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];

  if (scripts.length === 0) throw new Error('No JSON-LD on this page');

  return scripts
    .map(({ textContent }) => JSON.stringify(JSON.parse(textContent), null, 2))
    .join('\n\n');
};
