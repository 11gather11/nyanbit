import { useSyncExternalStore } from 'react'

import { bounds, parseProject, type Project } from './model'

// The learner's game, kept in this browser only. Each save is a new numbered version; the
// newest few stay, so an earlier one can be opened again.

export type Revision = {
  readonly revision: number
  readonly savedAt: number
  readonly project: Project
}

// Newest first.
export type Shelf = { readonly revisions: readonly Revision[] }

const storageKey = 'nyanbit:cat-game'
const version = 1

export const emptyShelf: Shelf = { revisions: [] }

export function parseShelf(raw: string | null): Shelf {
  if (!raw) return emptyShelf
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return emptyShelf
  }
  if (typeof value !== 'object' || value === null) return emptyShelf
  const record = value as Record<string, unknown>
  if (record['version'] !== version || !Array.isArray(record['revisions'])) return emptyShelf
  const revisions: Revision[] = []
  for (const entry of record['revisions'] as unknown[]) {
    if (typeof entry !== 'object' || entry === null) continue
    const item = entry as Record<string, unknown>
    const revision = item['revision']
    const savedAt = item['savedAt']
    const project = parseProject(item['project'])
    if (!Number.isInteger(revision) || (revision as number) < 1) continue
    if (typeof savedAt !== 'number' || !Number.isFinite(savedAt) || !project) continue
    if (revisions.some((r) => r.revision === revision)) continue
    revisions.push({ revision: revision as number, savedAt, project })
  }
  revisions.sort((a, b) => b.revision - a.revision)
  return { revisions: revisions.slice(0, bounds.revisions) }
}

export function withRevision(shelf: Shelf, project: Project, at: number): Shelf {
  const revision = (shelf.revisions[0]?.revision ?? 0) + 1
  return {
    revisions: [{ revision, savedAt: at, project }, ...shelf.revisions].slice(0, bounds.revisions),
  }
}

let current: Shelf | undefined
const listeners = new Set<() => void>()

function load(): Shelf {
  current ??= parseShelf(readStorage())
  return current
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return
    current = parseShelf(readStorage())
    onChange()
  }
  addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    removeEventListener('storage', onStorage)
  }
}

// The prerendered page knows nothing saved, so the first render matches it.
export function useShelf(): Shelf {
  return useSyncExternalStore(subscribe, load, () => emptyShelf)
}

/** What this browser has kept, read once per page load. */
export function readShelf(): Shelf {
  return load()
}

/** Saves `project` as the next version. `stored` is false if this browser refused to keep it. */
export function saveRevision(project: Project): {
  readonly revision: number
  readonly stored: boolean
} {
  current = withRevision(load(), project, Date.now())
  const stored = writeStorage(JSON.stringify({ version, ...current }))
  for (const listener of listeners) listener()
  return { revision: current.revisions[0]?.revision ?? 1, stored }
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

function writeStorage(value: string): boolean {
  try {
    localStorage.setItem(storageKey, value)
    return true
  } catch {
    return false
  }
}
