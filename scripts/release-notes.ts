// The site's release history (apps/web/src/releases.json), derived from the notes Release Please
// writes into CHANGELOG.md on its release pull request. Everything here is pure; GitHub access
// lives in sync-release-notes.ts.

export type Change = { readonly ja: string; readonly en: string; readonly pr: number | null }

export type Release = {
  readonly version: string
  readonly date: string
  readonly changes: readonly Change[]
  readonly contributors: readonly string[]
}

export type Account = { readonly login: string; readonly type?: string | undefined }

export type IncludedCommit = {
  readonly sha: string
  readonly message: string
  readonly author: Account | null
  readonly pull: {
    readonly number: number
    readonly author: Account | null
    readonly commits: readonly { readonly message: string; readonly author: Account | null }[]
  } | null
}

const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const datePattern = /^\d{4}-\d{2}-\d{2}$/
const loginPattern = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/

export function parseReleases(value: unknown): Release[] {
  if (!Array.isArray(value)) throw new Error('releases.json must be an array')
  const releases = value.map((item, i) => parseRelease(item, `releases[${i}]`))
  const seen = new Set<string>()
  for (const [i, release] of releases.entries()) {
    if (seen.has(release.version)) throw new Error(`releases.json lists ${release.version} twice`)
    seen.add(release.version)
    const older = releases[i + 1]
    if (older && compareVersions(release.version, older.version) <= 0)
      throw new Error(
        `releases.json must list newest first: ${release.version} before ${older.version}`,
      )
  }
  return releases
}

function parseRelease(value: unknown, at: string): Release {
  const record = exactRecord(value, ['version', 'date', 'changes', 'contributors'], at)
  const { version, date, changes, contributors } = record
  if (typeof version !== 'string' || !versionPattern.test(version))
    throw new Error(`${at}.version must look like 1.2.3`)
  if (typeof date !== 'string' || !datePattern.test(date) || !isCalendarDate(date))
    throw new Error(`${at}.date must be a YYYY-MM-DD date`)
  if (!Array.isArray(changes)) throw new Error(`${at}.changes must be an array`)
  if (!Array.isArray(contributors)) throw new Error(`${at}.contributors must be an array`)
  return {
    version,
    date,
    changes: changes.map((change, i) => parseChange(change, `${at}.changes[${i}]`)),
    contributors: contributors.map((login, i) => {
      if (typeof login !== 'string' || !loginPattern.test(login))
        throw new Error(`${at}.contributors[${i}] must be a GitHub login`)
      return login
    }),
  }
}

function parseChange(value: unknown, at: string): Change {
  const { ja, en, pr } = exactRecord(value, ['ja', 'en', 'pr'], at)
  for (const [key, text] of [
    ['ja', ja],
    ['en', en],
  ] as const) {
    if (typeof text !== 'string' || text !== flatText(text) || text === '')
      throw new Error(`${at}.${key} must be non-empty plain text on one line`)
  }
  if (pr !== null && !(typeof pr === 'number' && Number.isSafeInteger(pr) && pr > 0))
    throw new Error(`${at}.pr must be a pull request number or null`)
  return { ja: ja as string, en: en as string, pr }
}

function exactRecord(value: unknown, keys: readonly string[], at: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new Error(`${at} must be an object`)
  const actual = Object.keys(value).sort()
  if (actual.join() !== [...keys].sort().join())
    throw new Error(`${at} must have exactly the keys ${keys.join(', ')}`)
  return value as Record<string, unknown>
}

function isCalendarDate(date: string): boolean {
  return new Date(`${date}T00:00:00Z`).toISOString().startsWith(date)
}

export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (d !== 0) return d
  }
  return 0
}

export type ChangelogSection = { readonly date: string; readonly shas: readonly string[] }

// Release Please writes one `## [1.2.0](compare-url) (YYYY-MM-DD)` section per release (`##
// 1.2.0 (…)` when there is no earlier tag) and ends every commit bullet with a link to the full
// commit. Bullets without that link restate a commit listed elsewhere, as BREAKING CHANGES do.
export function changelogSection(
  changelog: string,
  version: string,
  repository: string,
): ChangelogSection {
  const lines = changelog.split(/\r?\n/)
  const header =
    /^###? \[?v?(\d+\.\d+\.\d+)\]?(?:\([^)\s]*\))?(?: "[^"]*")? \((\d{4}-\d{2}-\d{2})\)\s*$/
  const start = lines.findIndex((line) => header.exec(line)?.[1] === version)
  if (start === -1) throw new Error(`CHANGELOG.md has no section for ${version}`)
  const date = header.exec(lines[start] ?? '')?.[2] ?? ''
  const commitLink = new RegExp(
    `\\(\\[[0-9a-f]{7,40}\\]\\(https://github\\.com/${escapeRegExp(repository)}/commit/([0-9a-f]{40})\\)\\)`,
    'g',
  )
  const shas: string[] = []
  for (const line of lines.slice(start + 1)) {
    if (/^###? \[?v?\d/.test(line)) break
    if (!/^[*-] /.test(line)) continue
    // The subject is commit text and may carry a lookalike link; Release Please's own comes last.
    const sha = [...line.matchAll(commitLink)].at(-1)?.[1]
    if (sha && !shas.includes(sha)) shas.push(sha)
  }
  return { date, shas }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Commit and pull request text comes from anyone whose change was merged. The site shows it as
// plain text, so only invisible or layout-changing characters need to go: controls, bidi
// overrides and other format characters (ZWJ stays so emoji sequences survive), line breaks.
export function flatText(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[\p{Cf}]/gu, (c) => (c === '\u200d' ? c : ''))
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const maxGraphemes = 140

export function describeCommit(message: string, pr: number | null): string {
  const subject = flatText(message.split(/\r?\n/, 1)[0] ?? '')
  let text = subject.replace(/^[A-Za-z]+(?:\([^)]*\))?!?: */, '')
  if (pr !== null && text.endsWith(` (#${pr})`)) text = text.slice(0, -` (#${pr})`.length).trimEnd()
  if (text === '') text = subject
  const graphemes = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)]
  if (graphemes.length <= maxGraphemes) return text
  return `${graphemes
    .slice(0, maxGraphemes - 1)
    .map((g) => g.segment)
    .join('')
    .trimEnd()}…`
}

export function coAuthorLogins(message: string): string[] {
  const logins: string[] = []
  for (const match of message.matchAll(/^co-authored-by:[^<\n]*<([^<>\s]+)>\s*$/gim)) {
    const login = /^(?:\d+\+)?([^@+]+)@users\.noreply\.github\.com$/i.exec(match[1] ?? '')?.[1]
    if (login) logins.push(login)
  }
  return logins
}

function isPerson(account: Account | null): account is Account {
  return (
    account !== null &&
    account.type !== 'Bot' &&
    account.login.toLowerCase() !== 'ghost' &&
    loginPattern.test(account.login)
  )
}

export function creditedLogins(commits: readonly IncludedCommit[]): string[] {
  const accounts: (Account | null)[] = []
  for (const commit of commits) {
    accounts.push(commit.author, ...coAuthorLogins(commit.message).map((login) => ({ login })))
    if (!commit.pull) continue
    accounts.push(commit.pull.author)
    for (const prCommit of commit.pull.commits) {
      accounts.push(
        prCommit.author,
        ...coAuthorLogins(prCommit.message).map((login) => ({ login })),
      )
    }
  }
  return sortLogins(accounts.filter(isPerson).map((account) => account.login))
}

function sortLogins(logins: readonly string[]): string[] {
  const byKey = new Map<string, string>()
  for (const login of logins) {
    const key = login.toLowerCase()
    if (!byKey.has(key)) byKey.set(key, login)
  }
  return [...byKey.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, l]) => l)
}

export function draftRelease(
  version: string,
  date: string,
  commits: readonly IncludedCommit[],
): Release {
  const changes: Change[] = []
  for (const commit of commits) {
    const pr = commit.pull?.number ?? null
    const en = describeCommit(commit.message, pr)
    if (!changes.some((c) => c.pr === pr && c.en === en)) changes.push({ ja: en, en, pr })
  }
  return { version, date, changes, contributors: creditedLogins(commits) }
}

// A maintainer may rewrite the drafted text on the release pull request, often to give `ja` a
// real translation. Release Please rebuilds that branch from main whenever new commits land, so
// the previous draft is carried over: a change keeps its edited text when it still matches (by
// pull request and position within it, or by its `en` when it has none), changes added by hand
// stay, and hand-added contributors stay.
export function keepEdits(draft: Release, previous: Release | undefined): Release {
  if (!previous) return draft
  const previousByKey = new Map(changeKeys(previous.changes).map((key, i) => [key, i]))
  const used = new Set<number>()
  const changes = changeKeys(draft.changes).map((key, i) => {
    const index = previousByKey.get(key)
    const edited = index === undefined ? undefined : previous.changes[index]
    if (index === undefined || !edited) return draft.changes[i] as Change
    used.add(index)
    return edited
  })
  const added = previous.changes.filter((_, i) => !used.has(i))
  return {
    ...draft,
    changes: [...changes, ...added],
    contributors: sortLogins([...draft.contributors, ...previous.contributors]),
  }
}

function changeKeys(changes: readonly Change[]): string[] {
  const seen = new Map<number, number>()
  return changes.map((change) => {
    if (change.pr === null) return `en:${change.en}`
    const n = seen.get(change.pr) ?? 0
    seen.set(change.pr, n + 1)
    return `pr:${change.pr}:${n}`
  })
}

// Released entries come from main and stay as they are, so hand-written history (the first
// release among it) is never regenerated. Anything newer than the last release is the pending
// entry this pull request replaces.
export function withPending(
  releases: readonly Release[],
  lastReleased: string | undefined,
  pending: Release,
): Release[] {
  const released = releases.filter(
    (r) =>
      r.version !== pending.version &&
      (lastReleased === undefined || compareVersions(r.version, lastReleased) <= 0),
  )
  const newest = released[0]
  if (newest && compareVersions(pending.version, newest.version) <= 0)
    throw new Error(`release ${pending.version} is not newer than ${newest.version}`)
  return [pending, ...released]
}

export function pendingRelease(
  releases: readonly Release[],
  lastReleased: string | undefined,
): Release | undefined {
  return releases.find(
    (r) => lastReleased === undefined || compareVersions(r.version, lastReleased) > 0,
  )
}

const printWidth = 100

// The repository formatter (oxfmt, Prettier-compatible) checks every JSON file. It keeps an
// object broken over lines when its source is, and puts a string array on one line when it fits.
// Writing that layout here keeps the file stable under `vp check`.
export function serializeReleases(releases: readonly Release[]): string {
  if (releases.length === 0) return '[]\n'
  const entries = releases.map((release, i) => {
    const last = i === releases.length - 1
    const changes =
      release.changes.length === 0
        ? '[]'
        : `[\n${release.changes
            .map(
              (c, j) =>
                `      {\n        "ja": ${JSON.stringify(c.ja)},\n        "en": ${JSON.stringify(c.en)},\n        "pr": ${JSON.stringify(c.pr)}\n      }${j === release.changes.length - 1 ? '' : ','}`,
            )
            .join('\n')}\n    ]`
    return [
      '  {',
      `    "version": ${JSON.stringify(release.version)},`,
      `    "date": ${JSON.stringify(release.date)},`,
      `    "changes": ${changes},`,
      stringArray('    ', 'contributors', release.contributors),
      `  }${last ? '' : ','}`,
    ].join('\n')
  })
  return `[\n${entries.join('\n')}\n]\n`
}

function stringArray(indent: string, key: string, values: readonly string[]): string {
  const inline = `${indent}"${key}": [${values.map((v) => JSON.stringify(v)).join(', ')}]`
  if (values.length === 0 || inline.length <= printWidth) return inline
  return `${indent}"${key}": [\n${values.map((v) => `${indent}  ${JSON.stringify(v)}`).join(',\n')}\n${indent}]`
}
