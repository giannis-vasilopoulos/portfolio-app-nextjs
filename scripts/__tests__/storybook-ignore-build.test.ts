import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const script = join(import.meta.dirname, '..', 'storybook-ignore-build.sh');
let repo: string;

const git = (...args: string[]) =>
  execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();

// Commits a change to `path` and returns the new commit's SHA.
const commit = (path: string) => {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), String(Math.random()));
  git('add', '.');
  git('commit', '-qm', path);
  return git('rev-parse', 'HEAD');
};

// Vercel: exit 1 builds, exit 0 skips.
const run = (previousSha?: string) =>
  spawnSync('bash', [script], {
    cwd: repo,
    env: { ...process.env, VERCEL_GIT_PREVIOUS_SHA: previousSha },
  }).status;

describe('storybook-ignore-build.sh', () => {
  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'sb-ignore-'));
    git('init', '-q');
    git('config', 'user.email', 'test@example.com');
    git('config', 'user.name', 'test');
  });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  it('builds on a branch’s first deployment', () => {
    commit('README.md');
    expect(run(undefined)).toBe(1);
    expect(run('')).toBe(1);
  });

  it('builds when the last deployed commit is outside the shallow clone', () => {
    commit('README.md');
    expect(run('0123456789abcdef0123456789abcdef01234567')).toBe(1);
  });

  it('builds when a story changed', () => {
    const base = commit('README.md');
    commit('stories/button.stories.tsx');
    expect(run(base)).toBe(1);
  });

  it('skips when only unrelated files changed', () => {
    const base = commit('README.md');
    commit('e2e/home.spec.ts');
    expect(run(base)).toBe(0);
  });
});
