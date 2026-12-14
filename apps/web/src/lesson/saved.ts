import { useSyncExternalStore } from 'react'

import { activityIds, type ActivityId, type Completed } from './activities'

// What this browser remembers about the learner. No account, and never anything the learner typed.
export type Saved = {
  // When each activity was first cleared, in epoch milliseconds. An entry is never removed or moved.
  readonly cleared: Readonly<Partial<Record<ActivityId, number>>>
  // Where an unfinished lesson was left, exactly as stored. The lesson validates it before use.
  readonly resume: Readonly<Partial<Record<ActivityId, unknown>>>
}

const storageKey = 'nyanbit:progress'
const version = 1

export const emptySaved: Saved = { cleared: {}, resume: {} }

export function parseSaved(raw: string | null): Saved {
  if (!raw) return emptySaved
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return emptySaved
  }
  if (!isRecord(value)) return emptySaved
  const cleared: Partial<Record<ActivityId, number>> = {}
  const resume: Partial<Record<ActivityId, unknown>> = {}
  const storedCleared = isRecord(value['cleared']) ? value['cleared'] : {}
  const storedResume = isRecord(value['resume']) ? value['resume'] : {}
  for (const id of activityIds) {
    const at = storedCleared[id]
    if (typeof at === 'number' && Number.isFinite(at) && at > 0) cleared[id] = at
    if (storedResume[id] !== undefined) resume[id] = storedResume[id]
  }
  return { cleared, resume }
}

export function withCleared(saved: Saved, id: ActivityId, at: number): Saved {
  if (saved.cleared[id] !== undefined) return saved
  return { ...saved, cleared: { ...saved.cleared, [id]: at } }
}

export function withResume(saved: Saved, id: ActivityId, value: unknown): Saved {
  const { [id]: _old, ...rest } = saved.resume
  return { ...saved, resume: value === undefined ? rest : { ...rest, [id]: value } }
}

export function clearedSet(saved: Saved): Completed {
  return new Set(activityIds.filter((id) => saved.cleared[id] !== undefined))
}

// One copy per page load. Storage may be missing or refuse writes; then progress lasts for this visit.
let current: Saved | undefined
const listeners = new Set<() => void>()

function load(): Saved {
  current ??= parseSaved(readStorage())
  return current
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return
    current = parseSaved(readStorage())
    onChange()
  }
  addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    removeEventListener('storage', onStorage)
  }
}

function update(change: (saved: Saved) => Saved): void {
  const before = load()
  const next = change(before)
  if (next === before) return
  current = next
  writeStorage(JSON.stringify({ version, ...next }))
  for (const listener of listeners) listener()
}

// The prerendered page knows nothing about the learner, so the first render matches it.
export function useSaved(): Saved {
  return useSyncExternalStore(subscribe, load, () => emptySaved)
}

/** Records the first clear of `id`. Returns false when it was already cleared. */
export function markCleared(id: ActivityId): boolean {
  const first = load().cleared[id] === undefined
  update((saved) => withCleared(saved, id, Date.now()))
  return first
}

export function readResume(id: ActivityId): unknown {
  return load().resume[id]
}

export function saveResume(id: ActivityId, value: unknown): void {
  update((saved) =>
    JSON.stringify(saved.resume[id]) === JSON.stringify(value)
      ? saved
      : withResume(saved, id, value),
  )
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
    // Private windows may refuse storage; progress still shows for this visit.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
