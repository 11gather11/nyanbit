import type { CodeLanguage } from '../lesson/practice'
import type { GuideCommon, Stage } from './types'

// The main program, then a second one in a new place that uses the same shape.
export const conditionPrograms = ['meal', 'weather'] as const
export type ConditionProgram = (typeof conditionPrograms)[number]

type Names = { readonly test: string; readonly match: string; readonly otherwise: string }

// Python spells the same names in snake_case; these are already single words.
const names: Readonly<Record<ConditionProgram, Names>> = {
  meal: { test: 'hungry', match: 'feed', otherwise: 'play' },
  weather: { test: 'raining', match: 'nap', otherwise: 'walk' },
}

export type Branch = 'match' | 'otherwise'

// 1-based line numbers. Every language puts the branches on the same lines.
export const branchLine: Readonly<Record<Branch, number>> = { match: 3, otherwise: 5 }
export const testLine = 2

export function conditionCode(
  language: CodeLanguage,
  program: ConditionProgram,
  value: boolean,
): readonly string[] {
  const { test, match, otherwise } = names[program]
  switch (language) {
    case 'js':
    case 'ts':
      return [
        language === 'ts' ? `let ${test}: boolean = ${value};` : `let ${test} = ${value};`,
        `if (${test}) {`,
        `  ${match}();`,
        `} else {`,
        `  ${otherwise}();`,
        `}`,
      ]
    case 'python':
      return [
        `${test} = ${value ? 'True' : 'False'}`,
        `if ${test}:`,
        `    ${match}()`,
        `else:`,
        `    ${otherwise}()`,
      ]
  }
}

export function functionName(program: ConditionProgram, branch: Branch): string {
  const { match, otherwise } = names[program]
  return branch === 'match' ? match : otherwise
}

export function branchOf(value: boolean): Branch {
  return value ? 'match' : 'otherwise'
}

export type ConditionRun = {
  readonly program: ConditionProgram
  readonly value: boolean
  readonly predicted: Branch
  readonly branch: Branch
}

export type ConditionsState = {
  readonly language: CodeLanguage
  readonly program: ConditionProgram
  readonly values: Readonly<Record<ConditionProgram, boolean>>
  readonly prediction: Branch | undefined
  readonly last: ConditionRun | undefined
  readonly proved: {
    readonly mealTrue: boolean
    readonly mealFalse: boolean
    readonly weather: boolean
  }
  readonly unpredicted: boolean
}

export type ConditionsEvent =
  | { readonly type: 'language'; readonly language: CodeLanguage }
  | { readonly type: 'program'; readonly program: ConditionProgram }
  | { readonly type: 'set'; readonly value: boolean }
  | { readonly type: 'predict'; readonly branch: Branch }
  | { readonly type: 'run' }

export const initialConditions: ConditionsState = {
  language: 'js',
  program: 'meal',
  values: { meal: true, weather: true },
  prediction: undefined,
  last: undefined,
  proved: { mealTrue: false, mealFalse: false, weather: false },
  unpredicted: false,
}

export function reduceConditions(state: ConditionsState, event: ConditionsEvent): ConditionsState {
  switch (event.type) {
    case 'language':
      return { ...state, language: event.language }
    case 'program':
      if (state.program === event.program) return state
      // A run belongs to the program it ran; switching shows the new one fresh.
      return { ...state, program: event.program, prediction: undefined, last: undefined }
    case 'set':
      if (state.values[state.program] === event.value) return state
      return {
        ...state,
        values: { ...state.values, [state.program]: event.value },
        prediction: undefined,
        last: undefined,
      }
    case 'predict':
      return { ...state, prediction: event.branch, unpredicted: false }
    case 'run': {
      if (state.prediction === undefined) return { ...state, unpredicted: true }
      const value = state.values[state.program]
      const branch = branchOf(value)
      const right = state.prediction === branch
      const { proved } = state
      return {
        ...state,
        prediction: undefined,
        last: { program: state.program, value, predicted: state.prediction, branch },
        proved: {
          mealTrue: proved.mealTrue || (right && state.program === 'meal' && value),
          mealFalse: proved.mealFalse || (right && state.program === 'meal' && !value),
          weather: proved.weather || (right && state.program === 'weather'),
        },
        unpredicted: false,
      }
    }
  }
}

export type ConditionsOutcome =
  | 'ready'
  | 'unpredicted'
  | 'miss'
  | 'hit'
  | 'otherCase'
  | 'transfer'
  | 'done'

export function conditionsOutcome(state: ConditionsState): ConditionsOutcome {
  if (state.unpredicted) return 'unpredicted'
  const { mealTrue, mealFalse, weather } = state.proved
  if (mealTrue && mealFalse && weather) return 'done'
  const { last } = state
  if (!last) return 'ready'
  if (last.predicted !== last.branch) return 'miss'
  if (last.program === 'meal' && mealTrue && mealFalse) return 'transfer'
  if (last.program === 'meal') return 'otherCase'
  return 'hit'
}

// Which lines have run: the variable, the test, then the one branch.
export function ranLines(run: ConditionRun | undefined): readonly number[] {
  return run ? [1, testLine, branchLine[run.branch]] : []
}

export type ConditionsGuide = GuideCommon<'conditions'> & {
  readonly programs: Readonly<
    Record<
      ConditionProgram,
      {
        readonly tab: string
        readonly test: string
        readonly values: { readonly true: string; readonly false: string }
        readonly does: Readonly<Record<Branch, string>>
        readonly scene: (value: boolean, ran: Branch | undefined) => string
      }
    >
  >
  readonly languageLegend: string
  readonly programLegend: string
  readonly caseLegend: (test: string) => string
  readonly valueLabel: (literal: string, meaning: string) => string
  readonly predictLegend: string
  readonly predictOption: (line: number, call: string) => string
  readonly runButton: string
  readonly ranResult: (line: number, does: string) => string
  readonly codeTitle: (language: string) => string
  readonly stages: Readonly<Record<ConditionsOutcome, Stage>>
  readonly hints: { readonly miss: (test: string, value: string) => string }
  readonly checks: {
    readonly mealTrue: string
    readonly mealFalse: string
    readonly weather: string
  }
}
