#!/usr/bin/env node
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ESLint } from 'eslint'
import prettier from 'prettier'

/**
 * Single lint-staged task runner, invoked as:
 *
 *   node scripts/lint-staged-task.mjs <lint|format> <files...>
 *
 * lint-staged appends the staged file paths and chunks long argument lists to
 * fit the platform limit (~8k characters on Windows), so this script only ever
 * sees a safe number of files per process. ESLint/Prettier run via their Node
 * APIs — no nested CLIs and no command-line length concerns.
 *
 * - `lint`   → `eslint --fix --max-warnings=0`, then Prettier
 * - `format` → Prettier only
 *
 * Files changed here are re-staged by lint-staged automatically.
 */

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const PRETTIER_IGNORE_PATH = path.join(ROOT, '.prettierignore')

const [mode = 'format', ...files] = process.argv.slice(2)

async function lintAndFix() {
  const eslint = new ESLint({ cwd: ROOT, fix: true })
  const results = await eslint.lintFiles(files)
  ESLint.outputFixes(results)

  const formatter = await eslint.loadFormatter('stylish')
  const output = await formatter.format(results)
  if (output) process.stdout.write(output)

  const { errors, warnings } = results.reduce(
    (totals, result) => ({
      errors: totals.errors + result.errorCount,
      warnings: totals.warnings + result.warningCount,
    }),
    { errors: 0, warnings: 0 },
  )

  if (errors > 0 || warnings > 0) {
    throw new Error(
      `ESLint found ${errors} error(s) and ${warnings} warning(s) — the repo enforces zero warnings.`,
    )
  }
}

async function formatWithPrettier() {
  let changed = 0

  await Promise.all(
    files.map(async (file) => {
      // The Node API does not read .prettierignore implicitly.
      const fileInfo = await prettier.getFileInfo(file, {
        ignorePath: PRETTIER_IGNORE_PATH,
      })
      if (fileInfo.ignored || !fileInfo.inferredParser) return

      const source = await fs.readFile(file, 'utf8')
      const options = (await prettier.resolveConfig(file)) ?? {}
      const formatted = await prettier.format(source, { ...options, filepath: file })

      if (formatted !== source) {
        await fs.writeFile(file, formatted)
        changed += 1
      }
    }),
  )

  if (changed > 0) {
    process.stdout.write(`Prettier reformatted ${changed} file(s).\n`)
  }
}

async function main() {
  if (files.length === 0) return

  if (mode === 'lint') {
    await lintAndFix()
    await formatWithPrettier()
    return
  }

  if (mode === 'format') {
    await formatWithPrettier()
    return
  }

  throw new Error(`Unknown mode "${mode}" (expected "lint" or "format").`)
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`)
  process.exitCode = 1
})
