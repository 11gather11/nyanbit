// Compare the deployed pages byte for byte with the build that passed CI.
// Prints a Markdown table for the job summary and exits non-zero if any check fails.
//
//   node scripts/smoke.ts BASE_URL DIST_DIR

import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

export type Check = {
  readonly name: string
  readonly path: string
  readonly status: number
  readonly file: string
  readonly contentType: RegExp
}

export type Outcome = { readonly check: Check; readonly problem: string | undefined }

export async function siteChecks(dist: string): Promise<Check[]> {
  const html = /^text\/html\b/
  const checks: Check[] = [
    { name: 'home', path: '/', status: 200, file: 'index.html', contentType: html },
  ]
  for (const locale of ['ja', 'en']) {
    checks.push({
      name: `${locale} course map`,
      path: `/${locale}/map/`,
      status: 200,
      file: `${locale}/map/index.html`,
      contentType: html,
    })
    checks.push({
      name: `${locale} changelog`,
      path: `/${locale}/changelog/`,
      status: 200,
      file: `${locale}/changelog/index.html`,
      contentType: html,
    })
    const markdown = (await readdir(join(dist, locale, 'lessons')))
      .filter((name) => name.endsWith('.md'))
      .sort()[0]
    if (!markdown) throw new Error(`${dist}/${locale}/lessons has no Markdown lesson`)
    checks.push({
      name: `${locale} lesson Markdown`,
      path: `/${locale}/lessons/${markdown}`,
      status: 200,
      file: `${locale}/lessons/${markdown}`,
      contentType: /^text\/markdown\b/,
    })
  }
  checks.push({
    name: 'not found',
    path: '/nyanbit-smoke-test-missing-page/',
    status: 404,
    file: '404.html',
    contentType: html,
  })
  return checks
}

export async function runChecks(
  base: string,
  dist: string,
  checks: readonly Check[],
  options: { readonly attempts: number; readonly delayMs: number; readonly request?: typeof fetch },
): Promise<Outcome[]> {
  const request = options.request ?? fetch
  const outcomes: Outcome[] = []
  for (const check of checks) {
    const expected = await readFile(join(dist, check.file))
    let problem: string | undefined
    // Workers static assets reach every location a short while after `wrangler deploy` returns,
    // so the first requests may still see the previous version.
    for (let attempt = 1; attempt <= options.attempts; attempt++) {
      problem = await compare(request, new URL(check.path, base), check, expected)
      if (problem === undefined || attempt === options.attempts) break
      await new Promise((resolve) => setTimeout(resolve, options.delayMs))
    }
    outcomes.push({ check, problem })
  }
  return outcomes
}

async function compare(
  request: typeof fetch,
  url: URL,
  check: Check,
  expected: Buffer,
): Promise<string | undefined> {
  let response: Response
  try {
    response = await request(url, { headers: { 'cache-control': 'no-cache' }, redirect: 'manual' })
  } catch (error) {
    return `request failed: ${error instanceof Error ? error.message : String(error)}`
  }
  const body = Buffer.from(await response.arrayBuffer())
  if (response.status !== check.status) return `status ${response.status}, expected ${check.status}`
  const type = response.headers.get('content-type') ?? ''
  if (!check.contentType.test(type)) return `content-type ${type || '(none)'}`
  if (!body.equals(expected)) return `body differs from dist/${check.file}`
  return undefined
}

export function summary(base: string, outcomes: readonly Outcome[]): string {
  const rows = outcomes.map(
    ({ check, problem }) =>
      `| ${check.name} | \`${check.path}\` | ${check.status} | ${problem === undefined ? 'ok' : `**failed**: ${problem}`} |`,
  )
  return [
    `### Smoke test of ${base}`,
    '',
    '| Check | Path | Expected | Result |',
    '| --- | --- | --- | --- |',
    ...rows,
    '',
  ].join('\n')
}

if (import.meta.main) {
  const [base, dist] = process.argv.slice(2)
  if (!base || !dist) throw new Error('usage: node scripts/smoke.ts BASE_URL DIST_DIR')
  const outcomes = await runChecks(base, dist, await siteChecks(dist), {
    attempts: 12,
    delayMs: 5000,
  })
  console.log(summary(base, outcomes))
  if (outcomes.some((o) => o.problem !== undefined)) process.exitCode = 1
}
