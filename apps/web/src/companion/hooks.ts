import { activities } from '../lesson/activities'
import { useSaved } from '../lesson/saved'
import { viewCompanion, type CompanionView } from './achievements'
import { useCompanion, type CompanionRecord } from './companion'
import type { Look } from './look'

export type CompanionState = {
  readonly record: CompanionRecord
  readonly view: CompanionView
  // Undefined until the learner makes a cat; pages then draw the brand cat.
  readonly look: Look | undefined
}

export function useCompanionState(): CompanionState {
  const record = useCompanion()
  const saved = useSaved()
  const view = viewCompanion(activities, {
    cleared: new Set(Object.keys(saved.cleared)),
    owner: record.cat !== undefined,
    firstFix: record.firstFix,
  })
  const { cat } = record
  const look = cat && {
    coat: cat.coat,
    pattern: cat.pattern,
    wear: cat.wear && view.unlocked.has(cat.wear) ? cat.wear : undefined,
    growth: view.growth,
  }
  return { record, view, look }
}
