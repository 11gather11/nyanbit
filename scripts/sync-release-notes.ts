// Keeps apps/web/src/releases.json on the open Release Please pull request in step with the notes
// Release Please wrote there, so merging that pull request ships the release's changes and credits
// with the site. Runs only from the release workflow on main, with a repository-scoped GitHub App token.
//
//   snapshot --out FILE            save releases.json from the release PR before Release Please
//                                  rebuilds the branch, so hand edits survive the rebuild
//   sync --base SHA [--snapshot F] write the pending release entry onto the release PR
//   verify --ref TAG --version V   fail if the released tree lacks the entry for V
//   validate FILE                  check a local releases.json against the data contract

import { readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'

import {
  changelogSection,
  draftRelease,
  keepEdits,
  parseReleases,
  pendingRelease,
  serializeReleases,
  withPending,
  type Account,
  type IncludedCommit,
} from './release-notes.ts'

export const paths = {
  releases: 'apps/web/src/releases.json',
  changelog: 'CHANGELOG.md',
  manifest: '.release-please-manifest.json',
} as const

export type ReleasePull = { readonly number: number; readonly branch: string; readonly sha: string }
export type RepoFile = { readonly text: string; readonly sha: string }

export interface GitHub {
  readonly repository: string
  releasePull(): Promise<ReleasePull | undefined>
  file(path: string, ref: string): Promise<RepoFile | undefined>
  commit(sha: string): Promise<{ readonly message: string; readonly author: Account | null }>
  mergedPull(
    sha: string,
  ): Promise<{ readonly number: number; readonly author: Account | null } | undefined>
  pullCommits(
    pr: number,
  ): Promise<readonly { readonly message: string; readonly author: Account | null }[]>
  putFile(change: {
    readonly path: string
    readonly branch: string
    readonly text: string
    readonly sha: string | undefined
    readonly message: string
  }): Promise<void>
}

export type SyncResult =
  | { readonly kind: 'no-release-pull' }
  | { readonly kind: 'unchanged'; readonly pull: number; readonly version: string }
  | { readonly kind: 'updated'; readonly pull: number; readonly version: string }

export async function syncReleaseNotes(
  github: GitHub,
  options: { readonly base: string; readonly snapshot: string | undefined },
): Promise<SyncResult> {
  const pull = await github.releasePull()
  if (!pull) return { kind: 'no-release-pull' }

  const version = manifestVersion(await github.file(paths.manifest, pull.sha))
  if (!version) throw new Error(`release PR #${pull.number} has no version in ${paths.manifest}`)
  const lastReleased = manifestVersion(await github.file(paths.manifest, options.base))
  const changelog = await github.file(paths.changelog, pull.sha)
  if (!changelog) throw new Error(`release PR #${pull.number} has no ${paths.changelog}`)
  const current = await github.file(paths.releases, pull.sha)
  const releases = current ? parseReleases(JSON.parse(current.text)) : []

  const section = changelogSection(changelog.text, version, github.repository)
  const commits = await includedCommits(github, section.shas)
  const previous =
    (options.snapshot === undefined
      ? undefined
      : pendingRelease(parseReleases(JSON.parse(options.snapshot)), lastReleased)) ??
    pendingRelease(releases, lastReleased)
  const entry = keepEdits(draftRelease(version, section.date, commits), previous)
  const text = serializeReleases(withPending(releases, lastReleased, entry))

  if (current?.text === text) return { kind: 'unchanged', pull: pull.number, version }
  await github.putFile({
    path: paths.releases,
    branch: pull.branch,
    text,
    // The blob read at the PR head: if anyone pushes in between, GitHub refuses the write instead
    // of overwriting their change.
    sha: current?.sha,
    message: `chore: add ${version} to the site's release notes`,
  })
  return { kind: 'updated', pull: pull.number, version }
}

async function includedCommits(github: GitHub, shas: readonly string[]): Promise<IncludedCommit[]> {
  const pulls = new Map<number, IncludedCommit['pull']>()
  const commits: IncludedCommit[] = []
  for (const sha of shas) {
    const commit = await github.commit(sha)
    const merged = await github.mergedPull(sha)
    let pull: IncludedCommit['pull'] = null
    if (merged) {
      pull = pulls.get(merged.number) ?? {
        number: merged.number,
        author: merged.author,
        commits: await github.pullCommits(merged.number),
      }
      pulls.set(merged.number, pull)
    }
    commits.push({ sha, message: commit.message, author: commit.author, pull })
  }
  return commits
}

function manifestVersion(file: RepoFile | undefined): string | undefined {
  if (!file) return undefined
  const version: unknown = (JSON.parse(file.text) as Record<string, unknown>)['.']
  return typeof version === 'string' ? version : undefined
}

export async function verifyReleased(github: GitHub, ref: string, version: string): Promise<void> {
  const file = await github.file(paths.releases, ref)
  const releases = file ? parseReleases(JSON.parse(file.text)) : []
  if (!releases.some((r) => r.version === version))
    throw new Error(`${ref} was released without a ${version} entry in ${paths.releases}`)
}

const api = 'https://api.github.com'

export function restGitHub(
  repository: string,
  token: string,
  request: typeof fetch = fetch,
  targetBranch = 'main',
): GitHub {
  async function call(url: string, init: RequestInit = {}): Promise<Response> {
    const response = await request(url.startsWith('https://') ? url : `${api}${url}`, {
      ...init,
      headers: {
        accept: 'application/vnd.github+json',
        authorization: `Bearer ${token}`,
        'x-github-api-version': '2022-11-28',
        ...init.headers,
      },
    })
    if (!response.ok && response.status !== 404)
      throw new Error(`GitHub ${init.method ?? 'GET'} ${url} failed: ${response.status}`)
    return response
  }

  async function json<T>(url: string): Promise<T> {
    const response = await call(url)
    if (response.status === 404) throw new Error(`GitHub GET ${url} failed: 404`)
    return (await response.json()) as T
  }

  async function all<T>(url: string): Promise<T[]> {
    const items: T[] = []
    let next: string | undefined = url
    while (next) {
      const response = await call(next)
      if (response.status === 404) throw new Error(`GitHub GET ${next} failed: 404`)
      items.push(...((await response.json()) as T[]))
      next = /<([^>]+)>;\s*rel="next"/.exec(response.headers.get('link') ?? '')?.[1]
    }
    return items
  }

  const repo = `/repos/${repository}`
  const account = (user: { login: string; type?: string } | null): Account | null =>
    user ? { login: user.login, type: user.type } : null

  type PullJson = {
    number: number
    merged_at: string | null
    merge_commit_sha: string | null
    user: { login: string; type?: string } | null
    labels: { name: string }[]
    head: { ref: string; sha: string; repo: { full_name: string } | null }
    base: { ref: string; repo: { full_name: string } }
  }

  return {
    repository,
    async releasePull() {
      const open = await all<PullJson>(
        `${repo}/pulls?state=open&base=${encodeURIComponent(targetBranch)}&per_page=100`,
      )
      const release = open.filter(
        (p) =>
          p.head.repo?.full_name === repository &&
          p.head.ref.startsWith('release-please--') &&
          p.labels.some((l) => l.name === 'autorelease: pending'),
      )
      if (release.length > 1)
        throw new Error(`several open release PRs: ${release.map((p) => `#${p.number}`).join(' ')}`)
      const pull = release[0]
      return pull && { number: pull.number, branch: pull.head.ref, sha: pull.head.sha }
    },
    async file(path, ref) {
      const response = await call(`${repo}/contents/${path}?ref=${encodeURIComponent(ref)}`)
      if (response.status === 404) return undefined
      const body = (await response.json()) as { content: string; encoding: string; sha: string }
      if (body.encoding !== 'base64') throw new Error(`${path} at ${ref} is too large to read`)
      return { text: Buffer.from(body.content, 'base64').toString('utf8'), sha: body.sha }
    },
    async commit(sha) {
      const body = await json<{
        commit: { message: string }
        author: { login: string; type?: string } | null
      }>(`${repo}/commits/${sha}`)
      return { message: body.commit.message, author: account(body.author) }
    },
    async mergedPull(sha) {
      const pulls = (await all<PullJson>(`${repo}/commits/${sha}/pulls?per_page=100`))
        .filter(
          (p) =>
            p.merged_at !== null &&
            p.base.ref === targetBranch &&
            p.base.repo.full_name === repository,
        )
        .sort(
          (a, b) =>
            Number(b.merge_commit_sha === sha) - Number(a.merge_commit_sha === sha) ||
            a.number - b.number,
        )
      const pull = pulls[0]
      return pull && { number: pull.number, author: account(pull.user) }
    },
    async pullCommits(pr) {
      const commits = await all<{
        commit: { message: string }
        author: { login: string; type?: string } | null
      }>(`${repo}/pulls/${pr}/commits?per_page=100`)
      return commits.map((c) => ({ message: c.commit.message, author: account(c.author) }))
    },
    async putFile(change) {
      await call(`${repo}/contents/${change.path}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          message: change.message,
          content: Buffer.from(change.text, 'utf8').toString('base64'),
          branch: change.branch,
          ...(change.sha === undefined ? {} : { sha: change.sha }),
        }),
      }).then((response) => {
        if (response.status === 404) throw new Error(`branch ${change.branch} is gone`)
      })
    },
  }
}

async function main(): Promise<void> {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      out: { type: 'string' },
      base: { type: 'string' },
      snapshot: { type: 'string' },
      ref: { type: 'string' },
      version: { type: 'string' },
    },
  })
  const [command, file] = positionals

  if (command === 'validate') {
    if (!file) throw new Error('usage: validate FILE')
    const releases = parseReleases(JSON.parse(await readFile(file, 'utf8')))
    console.log(`${file}: ${releases.length} release(s) match the data contract`)
    return
  }

  const github = restGitHub(required('GITHUB_REPOSITORY'), required('GITHUB_TOKEN'))
  if (command === 'snapshot') {
    if (!values.out) throw new Error('usage: snapshot --out FILE')
    const pull = await github.releasePull()
    const current = pull && (await github.file(paths.releases, pull.sha))
    if (current) await writeFile(values.out, current.text)
    console.log(current ? `saved ${paths.releases} from #${pull?.number}` : 'nothing to save')
  } else if (command === 'sync') {
    if (!values.base) throw new Error('usage: sync --base SHA [--snapshot FILE]')
    const snapshot = values.snapshot
      ? await readFile(values.snapshot, 'utf8').catch((error: NodeJS.ErrnoException) => {
          if (error.code === 'ENOENT') return undefined
          throw error
        })
      : undefined
    const result = await syncReleaseNotes(github, { base: values.base, snapshot })
    console.log(
      result.kind === 'no-release-pull'
        ? 'no open release PR'
        : `${result.kind} ${result.version} on #${result.pull}`,
    )
  } else if (command === 'verify') {
    if (!values.ref || !values.version) throw new Error('usage: verify --ref TAG --version V')
    await verifyReleased(github, values.ref, values.version)
    console.log(`${values.ref} ships ${values.version} in ${paths.releases}`)
  } else {
    throw new Error(`unknown command ${command ?? '(none)'}`)
  }
}

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set`)
  return value
}

if (import.meta.main) await main()
