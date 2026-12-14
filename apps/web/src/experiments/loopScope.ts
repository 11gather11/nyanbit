import type { CodeLanguage } from '../lesson/practice'
import {
  repeatCode,
  repeatTrace,
  timesRun,
  type RepeatCode,
  type RepeatNames,
  type RepeatPlan,
  type Scope,
} from './repeat'
import type { GuideCommon, Stage } from './types'

export type ScopeAction = 'pet' | 'purr'

export const scopeTimes = 3
export const purrGuesses = [0, 1, 3] as const
export type PurrGuess = (typeof purrGuesses)[number]

export const scopeNames: RepeatNames<ScopeAction> = {
  count: 'times',
  calls: { pet: 'pet', purr: 'purr' },
}

export function scopePlan(purr: Scope): RepeatPlan<ScopeAction> {
  return {
    count: scopeTimes,
    steps: [
      { action: 'pet', scope: 'inside' },
      { action: 'purr', scope: purr },
    ],
  }
}

export function scopeCode(language: CodeLanguage, purr: Scope): RepeatCode<ScopeAction> {
  return repeatCode(language, scopePlan(purr), scopeNames)
}

export type ScopeRun = { readonly scope: Scope; readonly guess: PurrGuess; readonly purrs: number }

export type LoopScopeState = {
  readonly language: CodeLanguage
  readonly purr: Scope
  readonly phase:
    | {
        readonly kind: 'predicting'
        readonly guess: PurrGuess | undefined
        readonly ranWithoutGuess: boolean
      }
    | { readonly kind: 'ran'; readonly run: ScopeRun }
  readonly shown: Readonly<Partial<Record<Scope, ScopeRun>>>
  readonly proved: Readonly<Record<Scope, boolean>>
  readonly misses: number
}

export type LoopScopeEvent =
  | { readonly type: 'language'; readonly language: CodeLanguage }
  | { readonly type: 'move'; readonly purr: Scope }
  | { readonly type: 'guess'; readonly guess: PurrGuess }
  | { readonly type: 'run' }

const predicting = { kind: 'predicting', guess: undefined, ranWithoutGuess: false } as const

export const initialLoopScope: LoopScopeState = {
  language: 'js',
  purr: 'inside',
  phase: predicting,
  shown: {},
  proved: { inside: false, after: false },
  misses: 0,
}

export function reduceLoopScope(state: LoopScopeState, event: LoopScopeEvent): LoopScopeState {
  switch (event.type) {
    case 'language':
      return { ...state, language: event.language }
    case 'move':
      return event.purr === state.purr ? state : { ...state, purr: event.purr, phase: predicting }
    case 'guess':
      return { ...state, phase: { kind: 'predicting', guess: event.guess, ranWithoutGuess: false } }
    case 'run': {
      const guess = state.phase.kind === 'predicting' ? state.phase.guess : undefined
      if (guess === undefined) return { ...state, phase: { ...predicting, ranWithoutGuess: true } }
      const purrs = timesRun(repeatTrace(scopePlan(state.purr)), 'purr')
      const run: ScopeRun = { scope: state.purr, guess, purrs }
      const right = guess === purrs
      return {
        ...state,
        phase: { kind: 'ran', run },
        shown: { ...state.shown, [state.purr]: run },
        proved: { ...state.proved, [state.purr]: state.proved[state.purr] || right },
        misses: right ? 0 : state.misses + 1,
      }
    }
  }
}

export type LoopScopeOutcome =
  | 'ready'
  | 'unpredicted'
  | 'moved'
  | 'miss'
  | 'insideHit'
  | 'afterHit'
  | 'done'

export function loopScopeOutcome(state: LoopScopeState): LoopScopeOutcome {
  const { phase } = state
  if (phase.kind === 'ran') {
    if (phase.run.guess !== phase.run.purrs) return 'miss'
    if (state.proved.inside && state.proved.after) return 'done'
    return phase.run.scope === 'inside' ? 'insideHit' : 'afterHit'
  }
  if (phase.ranWithoutGuess) return 'unpredicted'
  if (state.proved.inside && state.proved.after) return 'done'
  return Object.keys(state.shown).length > 0 ? 'moved' : 'ready'
}

export type LoopScopeGuide = GuideCommon<'loop-scope'> & {
  readonly actions: Readonly<Record<ScopeAction, string>>
  readonly scopeLabels: Readonly<Record<Scope, string>>
  readonly languageLegend: string
  readonly moveLegend: string
  readonly guessLegend: string
  readonly guessOption: (count: number) => string
  readonly runButton: string
  readonly bracketLabel: (times: number) => string
  readonly afterLabel: string
  readonly codeTitle: (language: string) => string
  readonly lineLabel: (line: number, inLoop: boolean) => string
  readonly traceTitle: string
  readonly round: (round: number) => string
  readonly afterRound: string
  readonly compareTitle: string
  readonly compareEmpty: string
  readonly ran: (purrs: number, guess: number) => string
  readonly scene: (purrs: number | undefined) => string
  readonly stages: Readonly<Record<LoopScopeOutcome, Stage>>
  readonly hints: { readonly miss: readonly string[] }
  readonly checks: Readonly<Record<Scope, string>>
}
