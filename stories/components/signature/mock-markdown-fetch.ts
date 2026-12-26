import { spyOn } from 'storybook/test';

// A new Response each time: a body can be read only once.
export const mockMarkdownFetch = (): void => {
  spyOn(globalThis, 'fetch').mockImplementation(() =>
    Promise.resolve(
      new Response('# Ada Lovelace', {
        headers: { 'content-type': 'text/markdown; charset=utf-8' },
      }),
    ),
  );
};
