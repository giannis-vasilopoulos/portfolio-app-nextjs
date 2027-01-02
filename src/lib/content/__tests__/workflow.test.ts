import { existsSync, readFileSync } from 'node:fs';
import { workflow } from 'content-collections';
import { describe, expect, it } from 'vitest';

const { numbers, loop, example, gates, toolbox } = workflow;

const tools = toolbox.groups.flatMap((group) => group.tools);
const files = [
  ...loop.stages.map(({ file }) => file),
  ...example.links.map(({ file }) => file),
  ...tools.map((tool) => (tool.origin === 'mine' ? tool.file : undefined)),
].filter((file) => file !== undefined);

const getHeadingAnchors = (path: string): readonly string[] =>
  readFileSync(path, 'utf8')
    .split('\n')
    .filter((line) => /^#{1,6} /.test(line))
    .map((line) =>
      line
        .replace(/^#+ /, '')
        .toLowerCase()
        .replaceAll(/[^\w\- ]/g, '')
        .replaceAll(' ', '-'),
    );

describe('workflow.yaml', () => {
  it.each([...new Set(files)])('links to %s, which exists', (file) => {
    expect(existsSync(file.split('#')[0])).toBe(true);
  });

  it.each(files.filter((file) => file.includes('#')))('%s is a heading in that file', (file) => {
    const [path, anchor] = file.split('#');

    expect(getHeadingAnchors(path)).toContain(anchor);
  });

  it.each(gates.presets)('"$label" runs only checks from the list', ({ runs }) => {
    expect(gates.checks.map(({ id }) => id)).toEqual(expect.arrayContaining(runs));
  });

  it('has the eight stages once, in order', () => {
    const order = ['start', 'plan', 'slice', 'build', 'review', 'qa', 'ship', 'learn'];

    expect(loop.stages.map(({ id }) => id)).toEqual(order);
  });

  it('has four stages where a person decides', () => {
    const decisions = loop.stages.filter((stage) =>
      'solo' in stage ? stage.solo.checkpoint && stage.team.checkpoint : stage.checkpoint,
    );

    expect(decisions.map(({ id }) => id)).toEqual(['plan', 'review', 'ship', 'learn']);
  });

  it('counts the same pull requests in the numbers and in the over-the-limit note', () => {
    const [within, total] = numbers.items[0].value.split(' of ').map(Number);

    expect(loop.overLimit.note).toContain(`${total - within} of ${total} went over`);
  });
});
