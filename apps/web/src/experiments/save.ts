import type { Toy } from '../lesson/types'
import type { GuideCommon, Stage } from './types'

// A pretend notes app. `disk` is what was saved; `screen` is what the open app shows.
export const saveToys: readonly Toy[] = ['ball', 'yarn', 'wand']

export type Reopen = {
  readonly unsaved: boolean
  readonly savedChange: boolean
  readonly predicted: Toy
  readonly shown: Toy
}

export type SaveState = {
  readonly disk: Toy
  readonly screen: Toy
  // A save since the app was last opened that changed what is stored.
  readonly savedChange: boolean
  readonly prediction: Toy | undefined
  readonly last: Reopen | undefined
  readonly proved: {
    // Reopened with unsaved changes and predicted that they would be gone.
    readonly lost: boolean
    // Saved a change, reopened and predicted that it would still be there.
    readonly kept: boolean
  }
  readonly unpredicted: boolean
}

export type SaveEvent =
  | { readonly type: 'choose'; readonly toy: Toy }
  | { readonly type: 'save' }
  | { readonly type: 'predict'; readonly toy: Toy }
  | { readonly type: 'reopen' }

export const initialSave: SaveState = {
  disk: 'ball',
  screen: 'ball',
  savedChange: false,
  prediction: undefined,
  last: undefined,
  proved: { lost: false, kept: false },
  unpredicted: false,
}

export function reduceSave(state: SaveState, event: SaveEvent): SaveState {
  switch (event.type) {
    case 'choose':
      return { ...state, screen: event.toy, unpredicted: false }
    case 'save':
      if (state.screen === state.disk) return state
      return { ...state, disk: state.screen, savedChange: true }
    case 'predict':
      return { ...state, prediction: event.toy, unpredicted: false }
    case 'reopen': {
      if (state.prediction === undefined) return { ...state, unpredicted: true }
      const unsaved = state.screen !== state.disk
      const right = state.prediction === state.disk
      return {
        ...state,
        screen: state.disk,
        savedChange: false,
        prediction: undefined,
        last: {
          unsaved,
          savedChange: state.savedChange,
          predicted: state.prediction,
          shown: state.disk,
        },
        proved: {
          lost: state.proved.lost || (unsaved && right),
          kept: state.proved.kept || (!unsaved && state.savedChange && right),
        },
        unpredicted: false,
      }
    }
  }
}

export function isDirty(state: SaveState): boolean {
  return state.screen !== state.disk
}

export type SaveOutcome =
  | 'ready'
  | 'unpredicted'
  | 'unchanged'
  | 'lostMiss'
  | 'lostHit'
  | 'keptMiss'
  | 'keptHit'
  | 'done'

export function saveOutcome(state: SaveState): SaveOutcome {
  if (state.unpredicted) return 'unpredicted'
  if (state.proved.lost && state.proved.kept) return 'done'
  const { last } = state
  if (!last) return 'ready'
  const right = last.predicted === last.shown
  if (last.unsaved) return right ? 'lostHit' : 'lostMiss'
  if (!last.savedChange) return 'unchanged'
  return right ? 'keptHit' : 'keptMiss'
}

export type SaveGuide = GuideCommon<'save'> & {
  readonly simulation: string
  readonly appTitle: string
  readonly toys: Readonly<Record<Toy, string>>
  readonly favorite: string
  readonly pickLegend: string
  readonly saveButton: string
  readonly saved: string
  readonly unsaved: string
  readonly storage: { readonly title: string; readonly holds: (toy: string) => string }
  readonly predictLegend: string
  readonly reopenButton: string
  readonly reopened: (shown: string, guess: string) => string
  readonly scene: (toy: string) => string
  readonly stages: Readonly<Record<SaveOutcome, Stage>>
  readonly hints: { readonly lost: string; readonly kept: string; readonly unchanged: string }
  readonly checks: { readonly lost: string; readonly kept: string }
}
