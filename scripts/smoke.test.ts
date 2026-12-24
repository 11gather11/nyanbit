import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'

import { checkSite } from './smoke.ts'

const base = 'https://example.test'
const revision = 'abc123'
const client = await mkdtemp(join(tmpdir(), 'nyanbit-'))
const assets = ['assets/app.js', 'assets/lesson.js', 'assets/style.css', 'part-1.zip', 'cat.svg']
const pages = new Map([
  ['/', 'Nyanbit<script src="/assets/app.js"></script>'],
  ['/learn/tomorrow/pick', 'AIの案を試す'],
  ['/learn/files', 'PCでファイルを扱う'],
  ['/learn/request', '使う人に聞いて直す'],
  ['/learn/unknown', 'ページが見つかりません'],
])
before(async () => {
  await mkdir(join(client, 'assets'))
  for (const file of assets) await writeFile(join(client, file), file)
})
after(async () => rm(client, { force: true, recursive: true }))

const read = async ({ pathname }: URL) => {
  if (pathname === '/api/ask')
    return Response.json({ available: false }, { headers: { 'Cache-Control': 'no-store' } })
  if (assets.includes(pathname.slice(1))) return new Response(pathname.slice(1))
  return new Response(pages.get(pathname), {
    status: pathname === '/learn/unknown' ? 404 : 200,
    headers: {
      'X-Nyanbit-Revision': revision,
      'Content-Security-Policy': "script-src 'self' 'nonce-test'",
    },
  })
}

test('an exhausted AI budget does not break the sample route', async () => {
  assert.deepEqual(await checkSite(base, client, revision, read), { files: 5, available: false })
})

for (const key of [
  '/learn/files',
  '/learn/unknown',
  '/api/ask',
  '/assets/lesson.js',
  '/part-1.zip',
]) {
  test('rejects incorrect content on ' + key, async () => {
    await assert.rejects(
      checkSite(base, client, revision, async (url) =>
        url.pathname === key ? new Response('wrong') : read(url),
      ),
    )
  })
}
