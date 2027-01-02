// Counts the numbers on /workflow, to paste into content/workflow.yaml. Usage: node scripts/workflow-stats.mjs
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

// The pull request that added the size check: the count starts after it.
const SIZE_CHECK_PR = 140;

export const parseSizeRule = (workflow) => ({
  limit: Number(workflow.match(/LIMIT: (\d+)/)[1]),
  exclude: new RegExp(workflow.match(/EXCLUDE: '(.+)'/)[1]),
});

const hasLabel = ({ labels }) => labels.some(({ name }) => name === 'size/override');

export const countPullRequests = (pullRequests, { limit, exclude }) => {
  const start = pullRequests.find(({ number }) => number === SIZE_CHECK_PR).mergedAt;
  const counted = pullRequests.filter(({ author, mergedAt }) => !author.is_bot && mergedAt > start);
  // gh lists at most 100 files per pull request, so a bigger one would look too small.
  const cut = counted.find(({ files, changedFiles }) => files.length < changedFiles);
  if (cut)
    throw new Error(`#${cut.number}: gh listed ${cut.files.length} of ${cut.changedFiles} files`);

  const over = counted.filter(({ files }) => {
    const lines = files
      .filter(({ path }) => !exclude.test(path))
      .reduce((sum, { additions, deletions }) => sum + additions + deletions, 0);
    return lines > limit;
  });

  return {
    total: counted.length,
    over: over.map(({ number }) => number),
    unlabelled: over.filter((pullRequest) => !hasLabel(pullRequest)).map(({ number }) => number),
  };
};

export const countDecisions = (records) => {
  const statuses = records.map((record) => record.match(/\*\*Status:\*\* (\w+)/)[1]);
  const count = (status) => statuses.filter((value) => value === status).length;

  return { total: records.length, reversed: count('Superseded'), proposed: count('Proposed') };
};

export const countQaRuns = (useCases) => {
  const [, log] = useCases.split('\n## QA log\n');
  const results = log
    .split('\n')
    .filter((line) => /^\| \d{4}-/.test(line))
    .map((line) => line.split('|')[4]);

  return { total: results.length, failed: results.filter((result) => /fail/i.test(result)).length };
};

if (process.argv[1] === import.meta.filename) {
  const fields = 'number,author,mergedAt,labels,changedFiles,files';
  const args = ['pr', 'list', '--state', 'merged', '--limit', '1000', '--json', fields];
  const pullRequests = JSON.parse(execFileSync('gh', args, { maxBuffer: 2 ** 28 }));
  const rule = parseSizeRule(readFileSync('.github/workflows/pr-size.yml', 'utf8'));
  const { total, over, unlabelled } = countPullRequests(pullRequests, rule);
  const records = readdirSync('docs/adr').filter((file) => /^\d{4}-/.test(file));
  const decisions = countDecisions(records.map((file) => readFileSync(`docs/adr/${file}`, 'utf8')));
  const qa = countQaRuns(readFileSync('docs/USE-CASES.md', 'utf8'));

  console.log(`measured: ${new Date().toLocaleDateString('sv-SE')}
pull requests: ${total - over.length} of ${total} · ${over.length} over: ${over.map((n) => `#${n}`).join(' ')}
without the size/override label: ${unlabelled.join(' ') || 'none'}
decisions: ${decisions.total} · ${decisions.reversed} reversed · ${decisions.proposed} still proposals
QA runs: ${qa.total} · ${qa.failed} found failures`);
}
