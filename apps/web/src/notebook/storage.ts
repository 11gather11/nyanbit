import { serializeNotebook, type Notebook } from './model'

const key = 'nyanbit:notebook'

export function readNotebook() {
  try {
    return localStorage.getItem(key)
  } catch {
    return undefined
  }
}

export type Snapshot = ReturnType<typeof readNotebook>
export type WriteResult = 'stored' | 'blocked' | 'changed'

export function writeNotebook(previous: Snapshot, book: Notebook | null): WriteResult {
  const current = readNotebook()
  if (current === undefined) return 'blocked'
  if (current !== previous) {
    dispatchEvent(new Event(key))
    return 'changed'
  }
  try {
    if (book) localStorage.setItem(key, serializeNotebook(book))
    else localStorage.removeItem(key)
  } catch {
    return 'blocked'
  }
  dispatchEvent(new Event(key))
  return 'stored'
}

export function subscribeNotebook(refresh: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) refresh()
  }
  addEventListener('storage', onStorage)
  addEventListener(key, refresh)
  return () => {
    removeEventListener('storage', onStorage)
    removeEventListener(key, refresh)
  }
}
