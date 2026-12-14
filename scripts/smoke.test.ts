import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, before, describe, test } from 'node:test'

import { runChecks, siteChecks } from './smoke.ts'

const files: Record<string, string> = {
  'index.html': '<!doctype html><title>Nyanbit</title>',
  'ja/map/index.html': '<!doctype html><html lang="ja">',
  'en/map/index.html': '<!doctype html><html lang="en">',
  'ja/changelog/index.html': '<title>更新履歴</title>',
  'en/changelog/index.html': '<title>What’s new</title>',
  'ja/lessons/b.md': '# B',
  'ja/lessons/a.md': '# A',
  'en/lessons/a.md': '# A (en)',
  '404.html': '<!doctype html><title>404</title>',
}

let dist: string
let server: Server
let base: string
// What the fake deployment serves differently from dist, keyed by path.
let overrides: Record<string, { status?: number; body?: string; type?: string }> = {}

before(async () => {
  dist = await mkdtemp(join(tmpdir(), 'nyanbit-smoke-'))
  for (const [file, text] of Object.entries(files)) {
    await mkdir(dirname(join(dist, file)), { recursive: true })
    await writeFile(join(dist, file), text)
  }
  // Serves dist the way Workers static assets do with `not_found_handling: 404-page`.
  server = createServer(async (req, res) => {
    const path = new URL(req.url ?? '/', 'http://x').pathname
    const file = path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1)
    const known = file in files
    const override = overrides[path] ?? {}
    const body = override.body ?? (await readFile(join(dist, known ? file : '404.html'), 'utf8'))
    const type =
      override.type ??
      (file.endsWith('.md') ? 'text/markdown; charset=utf-8' : 'text/html; charset=utf-8')
    res.writeHead(override.status ?? (known ? 200 : 404), { 'content-type': type })
    res.end(body)
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (address === null || typeof address === 'string') throw new Error('no port')
  base = `http://127.0.0.1:${address.port}`
})

after(() => server.close())

const once = { attempts: 1, delayMs: 0 }
const problems = async () =>
  (await runChecks(base, dist, await siteChecks(dist), once))
    .filter((o) => o.problem !== undefined)
    .map((o) => `${o.check.path}: ${o.problem}`)

describe('smoke checks', () => {
  test('cover home, both course maps, a Markdown lesson per locale and the 404 page', async () => {
    assert.deepEqual(
      (await siteChecks(dist)).map((c) => `${c.status} ${c.path}`),
      [
        '200 /',
        '200 /ja/map/',
        '200 /ja/changelog/',
        '200 /ja/lessons/a.md',
        '200 /en/map/',
        '200 /en/changelog/',
        '200 /en/lessons/a.md',
        '404 /nyanbit-smoke-test-missing-page/',
      ],
    )
  })

  test('pass when the site serves exactly the deployed dist', async () => {
    overrides = {}
    assert.deepEqual(await problems(), [])
  })

  test('catch a page from another build, a soft 404 and Markdown served as HTML', async () => {
    overrides = {
      '/en/map/': { body: '<!doctype html><html lang="en"><!-- older build -->' },
      '/nyanbit-smoke-test-missing-page/': { status: 200 },
      '/ja/lessons/a.md': { type: 'text/html' },
    }
    assert.deepEqual(await problems(), [
      '/ja/lessons/a.md: content-type text/html',
      '/en/map/: body differs from dist/en/map/index.html',
      '/nyanbit-smoke-test-missing-page/: status 200, expected 404',
    ])
  })

  test('wait for the new version to reach the edge', async () => {
    let calls = 0
    const request = (async (input: string | URL | Request, init?: RequestInit) => {
      calls++
      if (calls === 1)
        return new Response('previous version', {
          status: 200,
          headers: { 'content-type': 'text/html' },
        })
      return fetch(input, init)
    }) as typeof fetch
    const [home] = await runChecks(base, dist, (await siteChecks(dist)).slice(0, 1), {
      attempts: 3,
      delayMs: 0,
      request,
    })
    assert.equal(home?.problem, undefined)
    assert.equal(calls, 2)
  })
})
