import { repeatTrace, timesRun, type RepeatPlan, type TraceEvent } from './repeat'
import type { GuideCommon, Stage } from './types'

export type CountAction = 'pet' | 'purr'

export function petPlan(count: number): RepeatPlan<CountAction> {
  return {
    count,
    steps: [
      { action: 'pet', scope: 'inside' },
      { action: 'purr', scope: 'after' },
    ],
  }
}

export const byHandGoal = 3
export const imagined = 100
export const countChoices = [2, 3, 5, 100] as const
export type CountChoice = (typeof countChoices)[number]

export type LoopCountState =
  | { readonly phase: 'byHand'; readonly pets: number }
  | { readonly phase: 'imagine' }
  | {
      readonly phase: 'ask'
      readonly count: CountChoice
      readonly runs: readonly CountChoice[]
    }

export type LoopCountEvent =
  | { readonly type: 'pet' }
  | { readonly type: 'imagine' }
  | { readonly type: 'toAsk' }
  | { readonly type: 'count'; readonly count: CountChoice }
  | { readonly type: 'run' }

export const initialLoopCount: LoopCountState = { phase: 'byHand', pets: 0 }

export function reduceLoopCount(state: LoopCountState, event: LoopCountEvent): LoopCountState {
  switch (state.phase) {
    case 'byHand':
      if (event.type === 'pet' && state.pets < byHandGoal) return { ...state, pets: state.pets + 1 }
      if (event.type === 'imagine' && state.pets >= byHandGoal) return { phase: 'imagine' }
      return state
    case 'imagine':
      return event.type === 'toAsk' ? { phase: 'ask', count: byHandGoal, runs: [] } : state
    case 'ask':
      if (event.type === 'count') return { ...state, count: event.count }
      if (event.type === 'run') return { ...state, runs: [...state.runs, state.count] }
      return state
  }
}

export function lastTrace(state: LoopCountState): readonly TraceEvent<CountAction>[] | undefined {
  if (state.phase === 'byHand')
    return state.pets === 0
      ? undefined
      : repeatTrace(state.pets >= byHandGoal ? petPlan(state.pets) : petsOnly(state.pets))
  if (state.phase !== 'ask') return undefined
  const last = state.runs.at(-1)
  return last === undefined ? undefined : repeatTrace(petPlan(last))
}

function petsOnly(count: number): RepeatPlan<CountAction> {
  return { count, steps: [{ action: 'pet', scope: 'inside' }] }
}

export const petsIn = (trace: readonly TraceEvent<CountAction>[] | undefined) =>
  trace ? timesRun(trace, 'pet') : 0
export const purrsIn = (trace: readonly TraceEvent<CountAction>[] | undefined) =>
  trace ? timesRun(trace, 'purr') : 0

export type LoopCountOutcome =
  | 'ready'
  | 'petting'
  | 'byHandDone'
  | 'imagine'
  | 'ask'
  | 'ranOnce'
  | 'sameCount'
  | 'done'

export function loopCountOutcome(state: LoopCountState): LoopCountOutcome {
  switch (state.phase) {
    case 'byHand':
      return state.pets === 0 ? 'ready' : state.pets < byHandGoal ? 'petting' : 'byHandDone'
    case 'imagine':
      return 'imagine'
    case 'ask': {
      const distinct = new Set(state.runs).size
      if (distinct >= 2) return 'done'
      if (state.runs.length === 0) return 'ask'
      return state.runs.length > 1 ? 'sameCount' : 'ranOnce'
    }
  }
}

export type LoopCountGuide = GuideCommon<'loop-count'> & {
  readonly petButton: string
  readonly imagineButton: string
  readonly toAskButton: string
  readonly countLegend: string
  readonly countOption: (count: number) => string
  readonly runButton: (count: number) => string
  readonly petsLabel: string
  readonly purrLabel: string
  readonly tally: (done: number, goal: number) => string
  readonly scene: (pets: number, purred: boolean) => string
  readonly imagineTally: (done: number, total: number) => string
  readonly result: (pets: number, purrs: number) => string
  readonly stages: Readonly<Record<LoopCountOutcome, Stage>>
  readonly hints: { readonly sameCount: string }
  readonly checks: { readonly byHand: string; readonly asked: string; readonly changed: string }
}
