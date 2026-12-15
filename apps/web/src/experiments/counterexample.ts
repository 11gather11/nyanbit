import type { CodeLanguage } from '../lesson/practice'
import type { GuideCommon, Stage } from './types'

// A made-up AI suggested a check for "a name of up to five letters fits the tag".
export const tagLimit = 5

export const operators = ['<', '<=', '>'] as const
export type Operator = (typeof operators)[number]

// What the AI wrote. It is wrong for a name of exactly five letters.
export const suggested: Operator = '<'

export function fits(operator: Operator, length: number): boolean {
  switch (operator) {
    case '<':
      return length < tagLimit
    case '<=':
      return length <= tagLimit
    case '>':
      return length > tagLimit
  }
}

// What the rule says, which is what a test should expect.
export function shouldFit(length: number): boolean {
  return length <= tagLimit
}

export function counterexampleCode(language: CodeLanguage, operator: Operator): readonly string[] {
  switch (language) {
    case 'js':
      return ['function fitsTag(name) {', `  return name.length ${operator} ${tagLimit};`, '}']
    case 'ts':
      return [
        'function fitsTag(name: string): boolean {',
        `  return name.length ${operator} ${tagLimit};`,
        '}',
      ]
    case 'python':
      return ['def fits_tag(name):', `    return len(name) ${operator} ${tagLimit}`]
  }
}

// The line the learner can change, 1-based, the same in every language.
export const operatorLine = 2

export type CaseResult = { readonly operator: Operator; readonly expected: boolean }

export type CounterexampleState = {
  readonly language: CodeLanguage
  readonly operator: Operator
  // What the learner expects for each test name, before running it.
  readonly expected: Readonly<Record<string, boolean>>
  // The last run of each test name, with the code it ran.
  readonly results: Readonly<Record<string, CaseResult>>
  readonly last: string | undefined
  // A test that the AI's own code failed, with an expectation that matches the rule.
  readonly found: string | undefined
  readonly unexpected: boolean
}

export type CounterexampleEvent =
  | { readonly type: 'language'; readonly language: CodeLanguage }
  | { readonly type: 'expect'; readonly name: string; readonly fits: boolean }
  | { readonly type: 'run'; readonly name: string }
  | { readonly type: 'operator'; readonly operator: Operator }

export const initialCounterexample: CounterexampleState = {
  language: 'js',
  operator: suggested,
  expected: {},
  results: {},
  last: undefined,
  found: undefined,
  unexpected: false,
}

export function reduceCounterexample(
  state: CounterexampleState,
  event: CounterexampleEvent,
): CounterexampleState {
  switch (event.type) {
    case 'language':
      return { ...state, language: event.language }
    case 'expect':
      return {
        ...state,
        expected: { ...state.expected, [event.name]: event.fits },
        last: state.last === event.name ? undefined : state.last,
        unexpected: false,
      }
    case 'operator':
      // Earlier runs stay, marked with the code they ran, so the learner sees what is stale.
      return state.operator === event.operator
        ? state
        : { ...state, operator: event.operator, last: undefined, unexpected: false }
    case 'run': {
      const expected = state.expected[event.name]
      if (expected === undefined) return { ...state, last: event.name, unexpected: true }
      const length = nameLength(event.name)
      const failed = fits(state.operator, length) !== expected
      const found =
        state.found ??
        (failed && state.operator === suggested && expected === shouldFit(length)
          ? event.name
          : undefined)
      return {
        ...state,
        results: { ...state.results, [event.name]: { operator: state.operator, expected } },
        last: event.name,
        found,
        unexpected: false,
      }
    }
  }
}

// Letters as a reader counts them, which is also what every language here returns for these names.
export function nameLength(name: string): number {
  return [...name].length
}

export type CaseView =
  | { readonly kind: 'unrun' }
  | { readonly kind: 'stale'; readonly reason: 'code' | 'expectation' }
  | { readonly kind: 'pass' | 'fail'; readonly fits: boolean; readonly expected: boolean }

export function caseView(state: CounterexampleState, name: string): CaseView {
  const result = state.results[name]
  if (!result) return { kind: 'unrun' }
  if (result.operator !== state.operator) return { kind: 'stale', reason: 'code' }
  if (state.expected[name] !== result.expected) return { kind: 'stale', reason: 'expectation' }
  const length = nameLength(name)
  const got = fits(result.operator, length)
  return { kind: got === shouldFit(length) ? 'pass' : 'fail', fits: got, expected: result.expected }
}

export type CounterexampleOutcome =
  | 'ready'
  | 'unexpected'
  | 'wrongRule'
  | 'original'
  | 'passing'
  | 'found'
  | 'fixing'
  | 'done'

// Cleared when the flaw was found, the code changed, and every test passes on the new code
// with expectations that match the rule.
export function counterexampleOutcome(
  state: CounterexampleState,
  names: readonly string[],
): CounterexampleOutcome {
  if (state.unexpected) return 'unexpected'
  const last = state.last === undefined ? undefined : state.results[state.last]
  if (state.last !== undefined && last && last.expected !== shouldFit(nameLength(state.last)))
    return 'wrongRule'
  if (state.found !== undefined) {
    const verified = names.every((name) => {
      const view = caseView(state, name)
      return view.kind === 'pass' && view.expected === shouldFit(nameLength(name))
    })
    if (verified && state.operator !== suggested) return 'done'
    return state.operator === suggested ? 'found' : 'fixing'
  }
  if (state.operator !== suggested) return 'original'
  return last ? 'passing' : 'ready'
}

export type CounterexampleGuide = GuideCommon<'counterexample'> & {
  readonly fictional: string
  readonly request: { readonly who: string; readonly text: string }
  readonly reply: { readonly who: string; readonly text: string; readonly tested: string }
  readonly rule: string
  readonly names: readonly string[]
  readonly languageLegend: string
  readonly codeTitle: (language: string) => string
  readonly operatorLabel: string
  readonly testsTitle: string
  readonly expectLegend: (name: string) => string
  readonly fitsLabel: Readonly<Record<'yes' | 'no', string>>
  readonly runButton: (name: string) => string
  readonly letters: (n: number) => string
  readonly verdict: Readonly<Record<CaseView['kind'], string>>
  readonly predictMatch: (same: boolean) => string
  readonly revised: string
  readonly said: (fits: boolean) => string
  readonly sceneFor: (name: string, fits: boolean | undefined) => string
  readonly stages: Readonly<Record<CounterexampleOutcome, Stage>>
  readonly hints: { readonly wrongRule: string; readonly fixing: string }
  readonly checks: { readonly found: string; readonly fixed: string; readonly verified: string }
}
