import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { setTimeout } from 'node:timers/promises'

type Read = (url: URL) => Promise<Response>

export async function checkSite(
  base: string,
  client: string,
  revision: string,
  read: Read = (url) => fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(12000) }),
) {
  const get = (path: string) => read(new URL(path, base))
  const deadline = Date.now() + 60_000
  let home = await get('/')
  while (home.headers.get('X-Nyanbit-Revision') !== revision && Date.now() < deadline) {
    await home.body?.cancel()
    await setTimeout(3000)
    home = await get('/')
  }
  assert.equal(
    home.headers.get('X-Nyanbit-Revision'),
    revision,
    'The current Worker does not serve this revision',
  )
  assert.equal(home.status, 200)
  const html = await home.text()
  assert.match(html, /Nyanbit/)
  assert.match(html, /\/assets\/[^"\s]+\.js/)
  for (const [path, title] of [
    ['/learn/tomorrow/pick', 'AIの案を試す'],
    ['/learn/files', 'PCでファイルを扱う'],
    ['/learn/request', '使う人に聞いて直す'],
    ['/learn/unknown', 'ページが見つかりません'],
  ] as const) {
    const page = await get(path)
    assert.equal(page.status, path === '/learn/unknown' ? 404 : 200, path)
    assert.equal(page.headers.get('X-Nyanbit-Revision'), revision, path)
    assert.match(
      page.headers.get('Content-Security-Policy') ?? '',
      /script-src 'self' 'nonce-[^']+'/,
    )
    assert.ok((await page.text()).includes(title), path)
  }
  const files = ['cat.svg', 'part-1.zip']
  for (const path of await readdir(join(client, 'assets'), {
    recursive: true,
    withFileTypes: true,
  })) {
    if (path.isFile() && /\.(js|css)$/.test(path.name)) {
      files.push(relative(client, join(path.parentPath, path.name)))
    }
  }
  assert.ok(
    files.some((path) => path.endsWith('.js') && html.includes('/' + path)),
    'No matching client script',
  )
  for (const file of files) {
    const response = await get('/' + file)
    assert.equal(response.status, 200, file)
    const bytes = await readFile(join(client, file))
    assert.ok(
      bytes.equals(Buffer.from(await response.arrayBuffer())),
      file + ' differs from CI build',
    )
  }
  const availability = await get('/api/ask')
  assert.equal(availability.status, 200)
  assert.equal(availability.headers.get('cache-control'), 'no-store')
  const body = await availability.json()
  assert.ok(
    typeof body === 'object' &&
      body !== null &&
      'available' in body &&
      typeof body.available === 'boolean',
    'Unexpected AI availability',
  )
  return { files: files.length, available: body.available }
}

if (import.meta.main) {
  const [, , site, directory, revision] = process.argv
  assert.ok(site && directory && revision, 'Expected SITE_URL CLIENT_DIST COMMIT_SHA')
  const result = await checkSite(site, directory, revision)
  console.log(
    'Verified home, three chapters, 404 and ' +
      result.files +
      ' assets for ' +
      revision +
      '. AI available: ' +
      result.available +
      '. No message was sent.',
  )
}
