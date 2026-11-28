import path from 'node:path';

const config = {
  '**/*.{js,jsx,ts,tsx}': (filenames) => {
    const relativePaths = filenames.map((f) => path.relative(process.cwd(), f)).join(' ');

    return [`oxlint --fix --deny-warnings ${relativePaths}`, `oxfmt ${relativePaths}`];
  },
  '!**/*.{js,jsx,ts,tsx}': 'oxfmt --no-error-on-unmatched-pattern',
};

export default config;
