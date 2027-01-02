import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  countDecisions,
  countPullRequests,
  countQaRuns,
  parseSizeRule,
} from '../workflow-stats.mjs';

const rule = parseSizeRule(readFileSync('.github/workflows/pr-size.yml', 'utf8'));

const buildPullRequest = (number: number, lines: number, overrides = {}) => ({
  number,
  author: { is_bot: false },
  mergedAt: `2026-12-01T00:00:${number - 100}Z`,
  labels: [] as { name: string }[],
  changedFiles: 1,
  files: [{ path: 'src/a.ts', additions: lines, deletions: 0 }],
  ...overrides,
});
const sizeCheck = buildPullRequest(140, 500);

describe('countPullRequests', () => {
  it('counts what people merged after the size check, by added and deleted lines', () => {
    const files = [
      { path: 'src/a.ts', additions: 100, deletions: 100 },
      { path: 'docs/a.md', additions: 900, deletions: 0 },
      { path: 'src/__tests__/a.test.ts', additions: 900, deletions: 0 },
    ];
    const pullRequests = [
      buildPullRequest(139, 500),
      sizeCheck,
      buildPullRequest(141, 0, { files, changedFiles: 3 }),
      buildPullRequest(142, 201, { labels: [{ name: 'size/override' }] }),
      buildPullRequest(143, 201),
      buildPullRequest(144, 500, { author: { is_bot: true } }),
    ];

    expect(countPullRequests(pullRequests, rule)).toEqual({
      total: 3,
      over: [142, 143],
      unlabelled: [143],
    });
  });

  it('stops when gh left files out', () => {
    const pullRequests = [sizeCheck, buildPullRequest(141, 1, { changedFiles: 101 })];

    expect(() => countPullRequests(pullRequests, rule)).toThrow('#141: gh listed 1 of 101 files');
  });
});

it('reads the limit and the exclusions of the PR size check', () => {
  expect(rule.limit).toBe(200);
  expect(rule.exclude.test('pnpm-lock.yaml')).toBe(true);
  expect(rule.exclude.test('src/a.ts')).toBe(false);
});

it('counts reversed and proposed decisions', () => {
  const records = ['Accepted. Amended', 'Superseded: exit', 'Superseded by A', 'Proposed'];

  expect(countDecisions(records.map((status) => `- **Status:** ${status}`))).toEqual({
    total: 4,
    reversed: 2,
    proposed: 1,
  });
});

it('reads the status of every decision in the repo', () => {
  const files = readdirSync('docs/adr').filter((file) => /^\d{4}-/.test(file));
  const records = files.map((file) => readFileSync(`docs/adr/${file}`, 'utf8'));

  expect(countDecisions(records).total).toBe(files.length);
});

it('counts a QA run as failed by its result, not by a skip or the notes', () => {
  const log = `
## QA log

| Date | Branch | Method | Result | Notes |
| --- | --- | --- | --- | --- |
| 2026-12-24 | a | e2e (196 pass, 31 skips) | 10/10 pass on this build | e2e fails on master |
| 2026-12-25 | c | manual | 9/10 pass, API-3 skipped | |
| 2026-12-26 | b | manual | 10/12 pass, A and B fail | |`;

  expect(countQaRuns(log)).toEqual({ total: 3, failed: 1 });
});

it('reads every row of the QA log in the repo', () => {
  const useCases = readFileSync('docs/USE-CASES.md', 'utf8');

  expect(countQaRuns(useCases).total).toBeGreaterThanOrEqual(19);
});
