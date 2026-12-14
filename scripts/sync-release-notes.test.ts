import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { parseReleases, serializeReleases, type Release } from './release-notes.ts'
import {
  paths,
  restGitHub,
  syncReleaseNotes,
  verifyReleased,
  type GitHub,
  type RepoFile,
} from './sync-release-notes.ts'

const repository = '11gather11/nyanbit'
const sha = (c: string) => c.repeat(40)
const link = (c: string) => `([${c.repeat(7)}](https://github.com/${repository}/commit/${sha(c)}))`

const firstRelease: Release = {
  version: '0.1.0',
  date: '2026-12-14',
  changes: [{ ja: '最初の公開版', en: 'First public release', pr: null }],
  contributors: ['11gather11'],
}

// An in-memory repository: files per ref, the open release PR, and the writes made to it.
function fakeGitHub(files: Record<string, Record<string, string>>, pullSha = 'release-head') {
  const writes: Parameters<GitHub['putFile']>[0][] = []
  const github: GitHub = {
    repository,
    async releasePull() {
      return files[pullSha]
        ? { number: 40, branch: 'release-please--branches--main', sha: pullSha }
        : undefined
    },
    async file(path, ref): Promise<RepoFile | undefined> {
      const text = files[ref]?.[path]
      return text === undefined ? undefined : { text, sha: `blob:${ref}:${path}` }
    },
    async commit(commitSha) {
      const commits: Record<string, { message: string; login: string }> = {
        [sha('a')]: { message: 'feat(web): read code aloud (#12)', login: 'alice' },
        [sha('b')]: { message: 'fix: direct fix by the maintainer', login: '11gather11' },
      }
      const commit = commits[commitSha]
      if (!commit) throw new Error(`unknown commit ${commitSha}`)
      return { message: commit.message, author: { login: commit.login, type: 'User' } }
    },
    async mergedPull(commitSha) {
      return commitSha === sha('a')
        ? { number: 12, author: { login: 'alice', type: 'User' } }
        : undefined
    },
    async pullCommits() {
      return [{ message: 'wip', author: { login: 'bob', type: 'User' } }]
    },
    async putFile(change) {
      writes.push(change)
    },
  }
  return { github, writes }
}

const releasePrFiles = (releases: readonly Release[]) => ({
  [paths.manifest]: '{\n  ".": "0.2.0"\n}\n',
  [paths.changelog]: `# Changelog\n\n## [0.2.0](https://github.com/${repository}/compare/v0.1.0...v0.2.0) (2026-12-20)\n\n\n### Features\n\n* **web:** read code aloud ([#12](https://github.com/${repository}/issues/12)) ${link('a')}\n\n\n### Bug Fixes\n\n* direct fix by the maintainer ${link('b')}\n\n## 0.1.0 (2026-12-14)\n`,
  [paths.releases]: serializeReleases(releases),
})

const mainFiles = {
  [paths.manifest]: '{\n  ".": "0.1.0"\n}\n',
  [paths.releases]: serializeReleases([firstRelease]),
}

describe('syncReleaseNotes', () => {
  test('does nothing while there is no release PR', async () => {
    const { github, writes } = fakeGitHub({ main: mainFiles })
    assert.deepEqual(await syncReleaseNotes(github, { base: 'main', snapshot: undefined }), {
      kind: 'no-release-pull',
    })
    assert.deepEqual(writes, [])
  })

  test('adds the pending release with its changes and credits to the release PR', async () => {
    const { github, writes } = fakeGitHub({
      main: mainFiles,
      'release-head': releasePrFiles([firstRelease]),
    })
    assert.deepEqual(await syncReleaseNotes(github, { base: 'main', snapshot: undefined }), {
      kind: 'updated',
      pull: 40,
      version: '0.2.0',
    })
    assert.equal(writes.length, 1)
    const [write] = writes
    assert.equal(write?.branch, 'release-please--branches--main')
    assert.equal(write?.sha, `blob:release-head:${paths.releases}`)
    assert.deepEqual(parseReleases(JSON.parse(write?.text ?? '')), [
      {
        version: '0.2.0',
        date: '2026-12-20',
        changes: [
          { ja: 'read code aloud', en: 'read code aloud', pr: 12 },
          { ja: 'direct fix by the maintainer', en: 'direct fix by the maintainer', pr: null },
        ],
        contributors: ['11gather11', 'alice', 'bob'],
      },
      firstRelease,
    ])
  })

  test('leaves a release PR that is already in step untouched', async () => {
    const first = fakeGitHub({ main: mainFiles, 'release-head': releasePrFiles([firstRelease]) })
    await syncReleaseNotes(first.github, { base: 'main', snapshot: undefined })
    const synced = first.writes[0]?.text ?? ''

    const files = releasePrFiles([firstRelease])
    files[paths.releases] = synced
    const again = fakeGitHub({ main: mainFiles, 'release-head': files })
    assert.equal(
      (await syncReleaseNotes(again.github, { base: 'main', snapshot: synced })).kind,
      'unchanged',
    )
    assert.deepEqual(again.writes, [])
  })

  test('restores translations from before Release Please rebuilt the branch', async () => {
    const translated: Release = {
      version: '0.1.1',
      date: '2026-12-16',
      changes: [{ ja: 'コードを音読できるようにした', en: 'read code aloud', pr: 12 }],
      contributors: ['alice'],
    }
    const { github, writes } = fakeGitHub({
      main: mainFiles,
      'release-head': releasePrFiles([firstRelease]),
    })
    await syncReleaseNotes(github, {
      base: 'main',
      snapshot: serializeReleases([translated, firstRelease]),
    })
    const [pending] = parseReleases(JSON.parse(writes[0]?.text ?? ''))
    assert.deepEqual(pending?.changes[0], {
      ja: 'コードを音読できるようにした',
      en: 'read code aloud',
      pr: 12,
    })
  })
})

test('verifyReleased fails a release whose tree lacks its site entry', async () => {
  const { github } = fakeGitHub({ 'v0.1.0': mainFiles, 'v0.2.0': mainFiles })
  await verifyReleased(github, 'v0.1.0', '0.1.0')
  await assert.rejects(verifyReleased(github, 'v0.2.0', '0.2.0'), /without a 0\.2\.0 entry/)
})

describe('restGitHub', () => {
  type Call = { url: string; init: RequestInit | undefined }
  function stub(routes: Record<string, () => Response>) {
    const calls: Call[] = []
    const request = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input)
      calls.push({ url, init })
      const route = routes[url]
      return route ? route() : new Response('not found', { status: 404 })
    }) as typeof fetch
    return { calls, request }
  }
  const api = `https://api.github.com/repos/${repository}`
  const json =
    (body: unknown, headers: Record<string, string> = {}) =>
    () =>
      new Response(JSON.stringify(body), { status: 200, headers })

  test('follows pagination for the commits of a pull request', async () => {
    const page = (n: number) =>
      Array.from({ length: n }, () => ({ commit: { message: 'm' }, author: { login: 'a' } }))
    const { request } = stub({
      [`${api}/pulls/12/commits?per_page=100`]: json(page(100), {
        link: `<${api}/pulls/12/commits?per_page=100&page=2>; rel="next", <${api}/pulls/12/commits?per_page=100&page=2>; rel="last"`,
      }),
      [`${api}/pulls/12/commits?per_page=100&page=2`]: json(page(30)),
    })
    const commits = await restGitHub(repository, 'secret-token', request).pullCommits(12)
    assert.equal(commits.length, 130)
  })

  test('finds only the labelled release PR from this repository', async () => {
    const pull = (number: number, ref: string, repo: string, labels: string[]) => ({
      number,
      merged_at: null,
      merge_commit_sha: null,
      user: { login: 'x' },
      labels: labels.map((name) => ({ name })),
      head: { ref, sha: `head-${number}`, repo: { full_name: repo } },
      base: { ref: 'main', repo: { full_name: repository } },
    })
    const { request } = stub({
      [`${api}/pulls?state=open&base=main&per_page=100`]: json([
        pull(1, 'release-please--branches--main', 'fork/nyanbit', ['autorelease: pending']),
        pull(2, 'feature', repository, ['autorelease: pending']),
        pull(3, 'release-please--branches--main', repository, ['autorelease: pending']),
      ]),
    })
    assert.deepEqual(await restGitHub(repository, 't', request).releasePull(), {
      number: 3,
      branch: 'release-please--branches--main',
      sha: 'head-3',
    })
  })

  test('picks the PR that merged a commit into main', async () => {
    const merged = (number: number, mergeSha: string, base = 'main') => ({
      number,
      merged_at: '2026-12-15T00:00:00Z',
      merge_commit_sha: mergeSha,
      user: { login: `author${number}`, type: 'User' },
      labels: [],
      head: { ref: 'x', sha: 'x', repo: null },
      base: { ref: base, repo: { full_name: repository } },
    })
    const { request } = stub({
      [`${api}/commits/${sha('a')}/pulls?per_page=100`]: json([
        merged(5, sha('z'), 'other'),
        merged(7, sha('z')),
        merged(9, sha('a')),
      ]),
    })
    assert.deepEqual(await restGitHub(repository, 't', request).mergedPull(sha('a')), {
      number: 9,
      author: { login: 'author9', type: 'User' },
    })
  })

  test('refuses to overwrite a release branch that moved, without leaking the token', async () => {
    const { request, calls } = stub({
      [`${api}/contents/${paths.releases}`]: () => new Response('conflict', { status: 409 }),
    })
    await assert.rejects(
      restGitHub(repository, 'secret-token', request).putFile({
        path: paths.releases,
        branch: 'release-please--branches--main',
        text: '[]\n',
        sha: 'old-blob',
        message: 'm',
      }),
      (error: Error) => error.message.includes('409') && !error.message.includes('secret-token'),
    )
    assert.deepEqual(JSON.parse(String(calls[0]?.init?.body)), {
      message: 'm',
      content: Buffer.from('[]\n').toString('base64'),
      branch: 'release-please--branches--main',
      sha: 'old-blob',
    })
  })
})
