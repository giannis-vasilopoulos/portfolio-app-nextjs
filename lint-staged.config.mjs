import path from 'node:path';

const JS = '**/*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}';

const toArgs = (filenames) => filenames.map((f) => path.relative(process.cwd(), f)).join(' ');

// Groups run in key order: .husky/pre-commit passes --concurrent false, so checks see the fixed files.
const config = {
  [JS]: (filenames) => [
    `oxlint --fix --deny-warnings ${toArgs(filenames)}`,
    `oxfmt ${toArgs(filenames)}`,
    // Whole-project commands take no file args: tsc ignores tsconfig when given files.
    'pnpm typecheck',
    `vitest related --run --project unit --passWithNoTests ${toArgs(filenames)}`,
  ],
  [`!${JS}`]: 'oxfmt --no-error-on-unmatched-pattern',
  'content/**': () => 'pnpm content',
  // Go and uv run pinned versions without a global install (as gitleaks in .husky/pre-commit).
  '.github/workflows/*.{yml,yaml}': 'go run github.com/rhysd/actionlint/cmd/actionlint@v1.7.12',
  '.github/{workflows/*,dependabot}.{yml,yaml}': 'uvx zizmor@1.33.1 --offline',
};

export default config;
