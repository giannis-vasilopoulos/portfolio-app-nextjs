/** @type {import('@commitlint/types').UserConfig} */
export default {
  extends: ['@commitlint/config-conventional'],
  // Dependabot writes its own messages; their release-note bodies can break line limits.
  ignores: [(message) => message.includes('Signed-off-by: dependabot[bot]')],
};
