import type { Locale } from './lesson/types'
import data from './releases.json' with { type: 'json' }

export type Version = string & { readonly __brand: 'Version' }
export type GitHubLogin = string & { readonly __brand: 'GitHubLogin' }

export type Release = {
  readonly version: Version
  readonly date: { readonly year: number; readonly month: number; readonly day: number }
  readonly iso: string
  readonly changes: readonly {
    readonly text: Readonly<Record<Locale, string>>
    readonly pr: number | null
  }[]
  readonly contributors: readonly GitHubLogin[]
}

export const repository = 'https://github.com/11gather11/nyanbit'

const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/
// GitHub's own rule: letters, digits and single inner hyphens, at most 39 characters.
const loginPattern = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/

// releases.json is written by release automation; anything off-contract fails the build here,
// before a version or login reaches a URL or a note reaches the page.
export function parseReleases(input: unknown): readonly Release[] {
  if (!Array.isArray(input)) throw new Error('releases must be an array')
  const releases = input.map((entry, i) => parseRelease(entry, `releases[${i}]`))
  releases.reduce<Release | undefined>((newer, older) => {
    if (newer && compareVersions(newer.version, older.version) <= 0)
      throw new Error(`releases must be newest first: ${newer.version} before ${older.version}`)
    if (newer && newer.iso < older.iso)
      throw new Error(`${newer.version} is dated before ${older.version}`)
    return older
  }, undefined)
  return releases
}

function parseRelease(input: unknown, at: string): Release {
  const entry = record(input, ['version', 'date', 'changes', 'contributors'], at)
  const version = string(entry.version, `${at}.version`)
  if (!versionPattern.test(version)) throw new Error(`${at}.version is not x.y.z: ${version}`)
  const iso = string(entry.date, `${at}.date`)
  const date = parseDate(iso, `${at}.date`)
  if (!Array.isArray(entry.changes) || entry.changes.length === 0)
    throw new Error(`${at}.changes must list at least one change`)
  const changes = entry.changes.map((change: unknown, i) => {
    const where = `${at}.changes[${i}]`
    const fields = record(change, ['ja', 'en', 'pr'], where)
    const pr = fields.pr
    if (pr !== null && !(Number.isSafeInteger(pr) && (pr as number) > 0))
      throw new Error(`${where}.pr must be a positive integer or null`)
    return {
      text: { ja: text(fields.ja, `${where}.ja`), en: text(fields.en, `${where}.en`) },
      pr: pr as number | null,
    }
  })
  if (!Array.isArray(entry.contributors) || entry.contributors.length === 0)
    throw new Error(`${at}.contributors must name at least one person`)
  const seen = new Set<string>()
  const contributors = entry.contributors.flatMap((login: unknown, i) => {
    const name = string(login, `${at}.contributors[${i}]`)
    if (!loginPattern.test(name)) throw new Error(`${at}.contributors[${i}] is not a login`)
    // Logins are case-insensitive on GitHub: one person is thanked once.
    if (seen.has(name.toLowerCase())) return []
    seen.add(name.toLowerCase())
    return [name as GitHubLogin]
  })
  return { version: version as Version, date, iso, changes, contributors }
}

function record(
  input: unknown,
  keys: readonly string[],
  at: string,
): Readonly<Record<string, unknown>> {
  if (typeof input !== 'object' || input === null || Array.isArray(input))
    throw new Error(`${at} must be an object`)
  const actual = Object.keys(input).sort()
  if (actual.join() !== [...keys].sort().join())
    throw new Error(`${at} must have exactly ${keys.join(', ')}; got ${actual.join(', ')}`)
  return input as Record<string, unknown>
}

function string(input: unknown, at: string): string {
  if (typeof input !== 'string') throw new Error(`${at} must be a string`)
  return input
}

function text(input: unknown, at: string): string {
  const value = string(input, at).trim()
  if (value === '') throw new Error(`${at} must not be empty`)
  return value
}

function parseDate(iso: string, at: string): Release['date'] {
  const [, y, m, d] = datePattern.exec(iso) ?? []
  const date = { year: Number(y), month: Number(m), day: Number(d) }
  const check = new Date(Date.UTC(date.year, date.month - 1, date.day))
  if (
    !y ||
    check.getUTCFullYear() !== date.year ||
    check.getUTCMonth() !== date.month - 1 ||
    check.getUTCDate() !== date.day
  )
    throw new Error(`${at} is not a YYYY-MM-DD date: ${iso}`)
  return date
}

function compareVersions(a: Version, b: Version): number {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number))
  for (let i = 0; i < 3; i++) {
    const diff = (x?.[i] ?? 0) - (y?.[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

export const releases = parseReleases(data)
export const latestRelease: Release | undefined = releases[0]

export const changelogPath = (locale: Locale) => `/${locale}/changelog/`
export const releaseUrl = (version: Version) => `${repository}/releases/tag/v${version}`
export const pullUrl = (pr: number) => `${repository}/pull/${pr}`
export const profileUrl = (login: GitHubLogin) => `https://github.com/${login}`
