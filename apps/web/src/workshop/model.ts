import { printed } from '../lesson/playground'
import { codeLanguages, syntaxes, type CodeLanguage } from '../lesson/practice'
import type { AiAsk, Locale } from '../lesson/types'
import { errorKind, type ErrorKind } from '../runtime/diagnostics'
import type { Chunk } from '../runtime/protocol'
import type { Program, RunPhase, RunResult } from '../runtime/runner'
import type { WorkshopSlug } from './slugs'
import { codeOnly } from './source'

export type ByLanguage<T> = Readonly<Record<CodeLanguage, T>>

// What a prediction claims about the real run. Which choice is right is never stored: the run decides.
export type Expect =
  | { readonly kind: 'line'; readonly at: number; readonly text: string }
  | { readonly kind: 'lines'; readonly count: number }
  | { readonly kind: 'error' }

export type Choice = { readonly id: string; readonly label: string; readonly expect: Expect }

export type LessonText<H extends string> = {
  readonly title: string
  readonly summary: string
  readonly goal: string
  readonly known: readonly string[]
  readonly unknown: readonly string[]
  readonly intro: string
  readonly question: string
  readonly choices: readonly Choice[]
  // Shown once the sample has really run; it may give the answer away.
  readonly explain: string | ByLanguage<string>
  readonly task: string
  readonly checks: readonly string[]
  // Each hint gets more specific the more runs fail in a row. None of them is the fixed code.
  readonly hints: Readonly<Record<H, readonly string[]>>
  readonly calls: ByLanguage<string>
  readonly success: string
  readonly asks: readonly AiAsk[]
}

export type Judged<H extends string> = {
  // One per check, in the order of `checks`.
  readonly passed: readonly boolean[]
  readonly hint: H | undefined
}

export type Where = {
  readonly language: CodeLanguage
  readonly locale: Locale
  // Lines the learner wrote; anything after them is the page's harness.
  readonly learnerLines: number
}

export type Probe<H extends string = string> = {
  readonly label: string
  readonly source: (draft: string, language: CodeLanguage) => string
  readonly judge: (
    result: RunResult,
    language: CodeLanguage,
    draft: string,
  ) => { readonly passed: boolean; readonly hint: H | undefined }
}

export type WorkshopLesson<H extends string = string> = {
  readonly slug: WorkshopSlug
  readonly text: Readonly<Record<Locale, LessonText<H>>>
  readonly sample: (language: CodeLanguage, locale: Locale) => string
  readonly starter: (language: CodeLanguage, locale: Locale) => string
  // Lines the page appends to call the learner's code with each case. Empty when there is none.
  readonly harness: (language: CodeLanguage, locale: Locale) => string
  readonly judge: (result: RunResult, where: Where) => Judged<H>
  readonly probes?: (locale: Locale) => readonly Probe<H>[]
  readonly predict?: 'step' | 'optional'
}

export function explainFor(text: LessonText<string>, language: CodeLanguage): string {
  return typeof text.explain === 'string' ? text.explain : text.explain[language]
}

export function explanations(text: LessonText<string>): readonly string[] {
  const { explain } = text
  return typeof explain === 'string'
    ? [explain]
    : codeLanguages.map((language) => `${syntaxes[language].label}: ${explain[language]}`)
}

export const lines = (text: string): readonly string[] => {
  const trimmed = text.replace(/\n+$/, '')
  return trimmed === '' ? [] : trimmed.split('\n')
}

export const say = (language: CodeLanguage, expression: string): string =>
  language === 'python' ? `print(${expression})` : `console.log(${expression});`

export const quote = (text: string): string => JSON.stringify(text)

// A harness line that opens one case in the output; the judge splits the output at these.
export const caseMark = '▶ '

export type HarnessCase = { readonly label: string; readonly call: string }

export function harnessLines(language: CodeLanguage, cases: readonly HarnessCase[]): string {
  return cases
    .flatMap(({ label, call }) => [say(language, quote(caseMark + label)), call])
    .join('\n')
}

export type Segments = {
  // Printed before the first case began: the learner's code ran on its own.
  readonly outside: readonly string[]
  // What each case printed; undefined for a case the run never reached.
  readonly cases: readonly (readonly string[] | undefined)[]
}

export function segments(text: string, count: number): Segments {
  const outside: string[] = []
  const cases: string[][] = []
  for (const line of lines(text)) {
    if (line.startsWith(caseMark)) cases.push([])
    else (cases.at(-1) ?? outside).push(line)
  }
  return { outside, cases: Array.from({ length: count }, (_, i) => cases[i]) }
}

const same = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((line, i) => line === b[i])

/** Each case passes when it printed exactly its lines. A case cut short by a failed run does not. */
export function casesPassed(
  result: RunResult,
  expected: readonly (readonly string[])[],
): { readonly passed: readonly boolean[]; readonly split: Segments } {
  const split = segments(printed(result.output), expected.length)
  const reached = split.cases.filter((found) => found !== undefined).length
  const passed = expected.map((want, i) => {
    const got = split.cases[i]
    if (got === undefined) return false
    if (result.status !== 'ok' && i === reached - 1) return false
    return same(got, want)
  })
  return { passed, split }
}

export function errorOf(result: RunResult) {
  if (result.status !== 'error') return undefined
  return { ...result.diagnostic, kind: errorKind(result.diagnostic) }
}

export type Finished = {
  readonly program: Program
  readonly result: RunResult
  readonly probes?: readonly RunResult[]
}

export type PredictOutcome =
  | { readonly kind: 'right'; readonly actual: Choice }
  | { readonly kind: 'wrong'; readonly actual: Choice }
  | { readonly kind: 'none' }

export function expectMet(expect: Expect, result: RunResult): boolean {
  if (expect.kind === 'error') return result.status === 'error'
  if (result.status !== 'ok') return false
  const out = lines(printed(result.output))
  return expect.kind === 'lines' ? out.length === expect.count : out[expect.at] === expect.text
}

export function predictOutcome(
  choices: readonly Choice[],
  chosen: string | undefined,
  result: RunResult,
): PredictOutcome {
  const actual = choices.find((choice) => expectMet(choice.expect, result))
  if (!actual) return { kind: 'none' }
  return { kind: actual.id === chosen ? 'right' : 'wrong', actual }
}

export type Target = 'predict' | 'exercise'

export type WorkshopState = {
  readonly language: CodeLanguage
  readonly choice: string | undefined
  readonly drafts: ByLanguage<string>
  readonly running: Target | undefined
  readonly phase: RunPhase
  readonly live: readonly Chunk[]
  readonly probing: string | undefined
  // The sample's run, with the prediction it was run against.
  readonly predicted: (Finished & { readonly choice: string | undefined }) | undefined
  readonly last: Finished | undefined
  // How many different attempts in a row got the same hint, for the hint ladder.
  readonly stuck: { readonly hint: string | undefined; readonly runs: number }
}

export type WorkshopAction =
  | { readonly type: 'language'; readonly language: CodeLanguage }
  | { readonly type: 'choose'; readonly choice: string }
  | { readonly type: 'edit'; readonly draft: string }
  | { readonly type: 'restore' }
  | { readonly type: 'start'; readonly target: Target }
  | { readonly type: 'phase'; readonly phase: RunPhase }
  | { readonly type: 'output'; readonly chunk: Chunk }
  | { readonly type: 'probe'; readonly label: string }
  | { readonly type: 'finish'; readonly target: Target; readonly run: Finished }

export function initialWorkshop(lesson: WorkshopLesson, locale: Locale): WorkshopState {
  const drafts = Object.fromEntries(
    codeLanguages.map((language) => [language, lesson.starter(language, locale)]),
  ) as Record<CodeLanguage, string>
  return {
    language: 'js',
    choice: undefined,
    drafts,
    running: undefined,
    phase: 'loading',
    live: [],
    probing: undefined,
    predicted: undefined,
    last: undefined,
    stuck: unstuck,
  }
}

const unstuck = { hint: undefined, runs: 0 }

/** The program the exercise actually runs: the learner's lines, then the page's harness. */
export function exerciseProgram(
  lesson: WorkshopLesson,
  locale: Locale,
  language: CodeLanguage,
  draft: string,
): Program {
  const harness = lesson.harness(language, locale)
  return { language, source: harness ? `${draft}\n${harness}` : draft }
}

export function learnerLines(draft: string): number {
  return draft.split('\n').length
}

export type CheckState = 'pass' | 'fail' | 'wait'
export type Check = { readonly label: string; readonly state: CheckState }

export type Verdict = {
  readonly passed: readonly boolean[]
  readonly probes: readonly Check[]
  readonly hint: string | undefined
  readonly failed: string | undefined
  readonly unchecked: boolean
  readonly all: boolean
}

const unsettled: ReadonlySet<RunResult['status']> = new Set([
  'stopped',
  'superseded',
  'unavailable',
  'invalid',
])

export function verdict(lesson: WorkshopLesson, locale: Locale, run: Finished): Verdict {
  const { language } = run.program
  const draft = draftOf(lesson, locale, run.program)
  const judged = lesson.judge(run.result, { language, locale, learnerLines: learnerLines(draft) })
  const usual = run.result.status === 'ok' && judged.passed.every(Boolean)
  const results = usual ? (run.probes ?? []) : []
  let failed: { readonly label: string; readonly hint: string | undefined } | undefined
  let settled = usual
  const probes = (lesson.probes?.(locale) ?? []).map((probe, i): Check => {
    const result = results[i]
    if (!settled || !result || unsettled.has(result.status)) {
      settled = false
      return { label: probe.label, state: 'wait' }
    }
    const { passed, hint } = probe.judge(result, language, draft)
    if (passed) return { label: probe.label, state: 'pass' }
    settled = false
    failed = { label: probe.label, hint }
    return { label: probe.label, state: 'fail' }
  })
  const hint = !usual
    ? errorOf(run.result)?.kind === 'syntax'
      ? undefined
      : judged.hint
    : failed?.hint
  const all = usual && probes.every((check) => check.state === 'pass')
  const unchecked = usual && !all && failed === undefined
  return { passed: judged.passed, probes, hint, failed: failed?.label, unchecked, all }
}

export function nextProbe(
  lesson: WorkshopLesson,
  locale: Locale,
  run: Finished,
): { readonly label: string; readonly program: Program } | undefined {
  const done = run.probes?.length ?? 0
  const { passed, probes } = verdict(lesson, locale, run)
  if (run.result.status !== 'ok' || !passed.every(Boolean)) return undefined
  if (probes.slice(0, done).some((check) => check.state !== 'pass')) return undefined
  const probe = lesson.probes?.(locale)[done]
  if (!probe) return undefined
  const { language } = run.program
  const draft = draftOf(lesson, locale, run.program)
  return { label: probe.label, program: { language, source: probe.source(draft, language) } }
}

export function strayCharacter(
  draft: string,
  line: number,
  language: CodeLanguage,
): { readonly found: string; readonly plain: string } | undefined {
  const code = codeOnly(draft, language).split('\n')[line - 1] ?? ''
  for (const char of code.replace(/[\p{ID_Start}_$][\p{ID_Continue}$]*/gu, '')) {
    const plain = plainOf(char)
    if (plain) return { found: char, plain }
  }
  return undefined
}

const lookalikes: Readonly<Record<string, string>> = {
  '“': '"',
  '”': '"',
  '‘': "'",
  '’': "'",
  '、': ',',
  '。': '.',
}

function plainOf(char: string): string | undefined {
  const code = char.codePointAt(0) ?? 0
  if (code >= 0xff01 && code <= 0xff5e) return String.fromCodePoint(code - 0xfee0)
  return lookalikes[char]
}

export function reduceWorkshop(
  lesson: WorkshopLesson,
  locale: Locale,
  state: WorkshopState,
  action: WorkshopAction,
): WorkshopState {
  switch (action.type) {
    case 'language':
      // The page stops any run first; results in another language are not this one's.
      return action.language === state.language
        ? state
        : {
            ...state,
            language: action.language,
            running: undefined,
            live: [],
            probing: undefined,
            predicted: undefined,
            last: undefined,
            stuck: unstuck,
          }
    case 'choose':
      return { ...state, choice: action.choice }
    case 'edit':
      return { ...state, drafts: { ...state.drafts, [state.language]: action.draft } }
    case 'restore':
      return {
        ...state,
        drafts: { ...state.drafts, [state.language]: lesson.starter(state.language, locale) },
      }
    case 'start':
      return { ...state, running: action.target, phase: 'loading', live: [], probing: undefined }
    case 'phase':
      return { ...state, phase: action.phase }
    case 'output':
      return { ...state, live: [...state.live, action.chunk] }
    case 'probe':
      return { ...state, probing: action.label }
    case 'finish': {
      const done = { ...state, running: undefined, live: [], probing: undefined }
      if (action.target === 'predict')
        return { ...done, predicted: { ...action.run, choice: state.choice } }
      const { hint } = verdict(lesson, locale, action.run)
      // Running the same code again is not a new attempt, and a stopped run says nothing.
      const repeat =
        action.run.program.source === state.last?.program.source ||
        unsettled.has(action.run.result.status)
      const stuck =
        hint === undefined
          ? unstuck
          : repeat
            ? state.stuck
            : { hint, runs: hint === state.stuck.hint ? state.stuck.runs + 1 : 1 }
      return { ...done, last: action.run, stuck }
    }
  }
}

export type ExerciseView = {
  readonly draft: string
  readonly program: Program
  // The shown result came from different code than the editor holds now.
  readonly stale: boolean
  readonly checks: readonly Check[]
  readonly judged: (Verdict & { readonly error?: ErrorKind }) | undefined
}

export function viewExercise(
  lesson: WorkshopLesson,
  locale: Locale,
  state: WorkshopState,
): ExerciseView {
  const draft = state.drafts[state.language]
  const program = exerciseProgram(lesson, locale, state.language, draft)
  const { last } = state
  const stale = last !== undefined && last.program.source !== program.source
  const labels = lesson.text[locale].checks
  if (!last) {
    const probes = (lesson.probes?.(locale) ?? []).map((probe) => probe.label)
    const checks = [...labels, ...probes].map((label): Check => ({ label, state: 'wait' }))
    return { draft, program, stale, checks, judged: undefined }
  }
  // Judged against the draft that ran, so line numbers keep meaning what they meant then.
  const judged = verdict(lesson, locale, last)
  const checks = [
    ...labels.map((label, i): Check => ({ label, state: judged.passed[i] ? 'pass' : 'fail' })),
    ...judged.probes,
  ]
  const error = errorOf(last.result)?.kind
  return { draft, program, stale, checks, judged: error ? { ...judged, error } : judged }
}

function draftOf(lesson: WorkshopLesson, locale: Locale, program: Program): string {
  const harness = lesson.harness(program.language, locale)
  return harness ? program.source.slice(0, -harness.length - 1) : program.source
}

/** The hint for the nth attempt stuck on it: later attempts climb to more specific wording. */
export function hintAt(ladder: readonly string[], runs: number): string | undefined {
  return ladder[Math.min(Math.max(runs - 1, 0), ladder.length - 1)]
}
