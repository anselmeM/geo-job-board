/**
 * lint-staged delegates to scripts/lint-staged-task.mjs, which runs ESLint and
 * Prettier via their Node APIs. lint-staged appends the staged file paths and
 * automatically chunks long argument lists (8,191 chars on Windows), so a
 * commit touching hundreds of files never produces an oversized command line.
 *
 * `lint` mirrors `eslint --fix --max-warnings=0` + `prettier --write`;
 * `format` mirrors `prettier --write`. Changed files are re-staged by
 * lint-staged automatically.
 */
export default {
  '*.{js,jsx}': 'node scripts/lint-staged-task.mjs lint',
  '*.{json,md,css,yml,yaml}': 'node scripts/lint-staged-task.mjs format',
}
