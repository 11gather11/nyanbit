import type { Locale, Mood } from './types'

export const reactions = ['happy', 'jump', 'surprise'] as const
export type Reaction = (typeof reactions)[number]

// What petting does before the learner changes anything.
export const firstReaction: Reaction = 'happy'

export const reactionMood: Readonly<Record<Reaction, Mood>> = {
  happy: 'happy',
  jump: 'happy',
  surprise: 'wow',
}

export type Stage = 'start' | 'first' | 'pending' | 'changed'

// A first lesson with no code: one button, a rule the learner picks, and the result.
export type FirstSteps = {
  readonly slug: 'first-steps'
  readonly locale: Locale
  readonly title: string
  readonly summary: string
  readonly goal: string
  readonly unknown: readonly string[]
  readonly pet: string
  readonly chooseLegend: string
  readonly reactions: Readonly<
    Record<Reaction, { readonly label: string; readonly result: string }>
  >
  readonly scene: { readonly idle: string; readonly after: (result: string) => string }
  readonly stages: Readonly<Record<Stage, { readonly title: string; readonly say: string }>>
  readonly checklist: readonly [string, string, string]
  readonly trace: {
    readonly title: string
    readonly input: string
    readonly rule: string
    readonly result: string
    readonly times: (count: number) => string
    readonly nextTime: string
    readonly notTried: string
    // Marks what the pet before this one did, when it did something else.
    readonly before: string
  }
  readonly next: { readonly title: string; readonly body: string; readonly label: string }
  // A direct way to the first code lesson for those who want to skip ahead.
  readonly shortcut: { readonly lead: string; readonly label: string }
  readonly ai: { readonly label: string; readonly request: string }
}

export type FirstStepsState = {
  // What the next pet will do.
  readonly chosen: Reaction
  // What the last pet did, and what the one before it did; it stays put while the learner picks
  // something else.
  readonly last:
    | {
        readonly reaction: Reaction
        readonly count: number
        readonly before: Reaction | undefined
      }
    | undefined
  readonly changed: boolean
}

export type FirstStepsAction =
  | { readonly type: 'choose'; readonly reaction: Reaction }
  | { readonly type: 'pet' }

export const initialFirstSteps: FirstStepsState = {
  chosen: firstReaction,
  last: undefined,
  changed: false,
}

export function reduceFirstSteps(
  state: FirstStepsState,
  action: FirstStepsAction,
): FirstStepsState {
  switch (action.type) {
    case 'choose':
      return state.last ? { ...state, chosen: action.reaction } : state
    case 'pet':
      return {
        ...state,
        last: {
          reaction: state.chosen,
          count: (state.last?.count ?? 0) + 1,
          before: state.last?.reaction,
        },
        changed: state.changed || state.chosen !== firstReaction,
      }
  }
}

export function viewFirstSteps(state: FirstStepsState) {
  const { last, chosen } = state
  const stage: Stage = !last
    ? 'start'
    : chosen !== last.reaction
      ? 'pending'
      : state.changed
        ? 'changed'
        : 'first'
  return {
    stage,
    pending: last !== undefined && chosen !== last.reaction,
    done: [last !== undefined, state.changed || chosen !== firstReaction, state.changed] as const,
  }
}
