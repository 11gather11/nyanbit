import { useSyncExternalStore } from 'react'

import { stations, type StationId } from './catalog'

const prefix = 'nyanbit:studio:'
const inMemory = new Set<StationId>()

function listen(notify: () => void) {
  const changed = (event: StorageEvent) => {
    if (event.key === null || event.key.startsWith(prefix)) notify()
  }
  addEventListener('storage', changed)
  addEventListener(prefix, notify)
  return () => {
    removeEventListener('storage', changed)
    removeEventListener(prefix, notify)
  }
}

function snapshot() {
  try {
    return stations
      .filter((s) => inMemory.has(s.id) || localStorage.getItem(prefix + s.id) === '1')
      .map((s) => s.id)
      .join(',')
  } catch {
    return [...inMemory].join(',')
  }
}

export function useStudioProgress() {
  const raw = useSyncExternalStore(listen, snapshot, () => '')
  const ids = new Set(raw.split(','))
  const done = (id: StationId) => ids.has(id)
  return {
    done,
    next: stations.find((s) => !done(s.id)),
    count: stations.filter((s) => done(s.id)).length,
  }
}

export function recordStation(id: StationId) {
  try {
    localStorage.setItem(prefix + id, '1')
    inMemory.delete(id)
  } catch {
    inMemory.add(id)
  }
  dispatchEvent(new Event(prefix))
  return !inMemory.has(id)
}
