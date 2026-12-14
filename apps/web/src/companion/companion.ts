import { useSyncExternalStore } from 'react'

import { coats, patterns, wears, type Coat, type Pattern, type Wear } from './look'

declare const nicknameBrand: unique symbol
// A name that passed `parseNickname`: short, one line, nothing invisible.
export type Nickname = string & { readonly [nicknameBrand]: true }

export type CompanionCat = {
  readonly name: Nickname
  readonly coat: Coat
  readonly pattern: Pattern
  // What the learner chose to wear. Shown only while it is unlocked.
  readonly wear: Wear | undefined
}

// What this browser keeps about the learner's own cat, apart from lesson progress.
export type CompanionRecord = {
  readonly cat: CompanionCat | undefined
  // Earned once by really fixing a broken program; the code itself is never kept.
  readonly firstFix: boolean
}

export const nicknameLimit = 8
const storageKey = 'nyanbit:companion'
const version = 1

export const emptyCompanion: CompanionRecord = { cat: undefined, firstFix: false }

export type NicknameResult =
  | { readonly ok: true; readonly name: Nickname }
  | { readonly ok: false; readonly reason: 'empty' | 'tooLong' }

// Controls, bidi overrides and zero-width marks could hide text or flip it; the joiner stays for emoji.
const invisible =
  /[\p{Cc}\u00ad\u061c\u180e\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/gu

export function parseNickname(raw: string): NicknameResult {
  const name = raw.normalize('NFC').replace(/\s+/gu, ' ').replace(invisible, '').trim()
  if (name === '') return { ok: false, reason: 'empty' }
  // The second bound stops a single "character" built from endless joiners and modifiers.
  if (nicknameLength(name) > nicknameLimit || name.length > nicknameLimit * 16)
    return { ok: false, reason: 'tooLong' }
  return { ok: true, name: name as Nickname }
}

// Counted as people see characters, so one emoji or one kana is one.
export function nicknameLength(text: string): number {
  return [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].length
}

export function parseCompanion(raw: string | null): CompanionRecord {
  if (!raw) return emptyCompanion
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return emptyCompanion
  }
  if (!isRecord(value) || value['version'] !== version) return emptyCompanion
  return { cat: parseCat(value['cat']), firstFix: value['firstFix'] === true }
}

function parseCat(value: unknown): CompanionCat | undefined {
  if (!isRecord(value) || typeof value['name'] !== 'string') return undefined
  const name = parseNickname(value['name'])
  if (!name.ok) return undefined
  return {
    name: name.name,
    coat: oneOf(coats, value['coat']) ?? 'ginger',
    pattern: oneOf(patterns, value['pattern']) ?? 'plain',
    wear: oneOf(wears, value['wear']),
  }
}

function oneOf<T extends string>(options: readonly T[], value: unknown): T | undefined {
  return options.find((option) => option === value)
}

export function serializeCompanion(record: CompanionRecord): string {
  return JSON.stringify({ version, ...record })
}

// One copy per page load, like saved progress. Storage may refuse writes; then it lasts this visit.
let current: CompanionRecord | undefined
const listeners = new Set<() => void>()

function load(): CompanionRecord {
  current ??= parseCompanion(readStorage())
  return current
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return
    current = parseCompanion(readStorage())
    onChange()
  }
  addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    removeEventListener('storage', onStorage)
  }
}

function update(change: (record: CompanionRecord) => CompanionRecord): void {
  const before = load()
  const next = change(before)
  if (next === before) return
  current = next
  writeStorage(serializeCompanion(next))
  for (const listener of listeners) listener()
}

// The prerendered page has no cat, so the first render matches it.
export function useCompanion(): CompanionRecord {
  return useSyncExternalStore(subscribe, load, () => emptyCompanion)
}

export function saveCat(cat: CompanionCat): void {
  update((record) => ({ ...record, cat }))
}

/** Records the first real bug fix. Returns false when it was already earned. */
export function markFirstFix(): boolean {
  const first = !load().firstFix
  update((record) => (record.firstFix ? record : { ...record, firstFix: true }))
  return first
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

function writeStorage(value: string): void {
  try {
    localStorage.setItem(storageKey, value)
  } catch {
    // Private windows may refuse storage; the cat still shows for this visit.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
