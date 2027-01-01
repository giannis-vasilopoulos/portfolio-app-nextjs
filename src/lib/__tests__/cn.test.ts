import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cn } from '../cn';

const css = readFileSync('src/styles/design-system.css', 'utf8');
const textSizes = [...css.matchAll(/^\s*--text-([a-z\d]+(?:-[a-z\d]+)*):/gm)].map(
  ([, name]) => `text-${name}`,
);

describe('cn', () => {
  it('finds the text sizes in the stylesheet', () => {
    expect(textSizes).toContain('text-body-sm');
  });

  it.each(textSizes)('keeps %s next to a text colour, in either order', (size) => {
    expect(cn(size, 'text-fg')).toBe(`${size} text-fg`);
    expect(cn('text-fg', size)).toBe(`text-fg ${size}`);
  });

  it('keeps only the last of two sizes', () => {
    expect(cn('text-body-sm text-fg', 'text-mono-sm')).toBe('text-fg text-mono-sm');
    expect(cn('text-body-sm', 'text-sm')).toBe('text-sm');
  });

  it('keeps only the last of two text colours', () => {
    expect(cn('text-body-sm text-fg', 'text-fg-muted')).toBe('text-body-sm text-fg-muted');
  });
});
