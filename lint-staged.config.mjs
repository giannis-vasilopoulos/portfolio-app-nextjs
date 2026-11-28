import path from 'node:path';

const config = {
  '**/*.{js,jsx,ts,tsx}': (filenames) => {
    const relativePaths = filenames.map((f) => path.relative(process.cwd(), f)).join(' ');

    return [`oxlint --fix --deny-warnings ${relativePaths}`, `prettier --write ${relativePaths}`];
  },
  '!**/*.{js,jsx,ts,tsx}': ['prettier --write --ignore-unknown'],
};

export default config;
