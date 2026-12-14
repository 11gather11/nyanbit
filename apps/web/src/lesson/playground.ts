import { errorKind, type ErrorKind } from '../runtime/diagnostics'
import type { Chunk } from '../runtime/protocol'
import type { Program, RunPhase, RunResult } from '../runtime/runner'
import { codeLanguages, syntaxes, type CodeLanguage } from './practice'
import type { AiAsk, Locale } from './types'

// The cat's name before and after renaming in the example, and the name the challenge asks for second.
export type Names = { readonly first: string; readonly second: string; readonly goal: string }

/** Four lines in every language: name the cat, call it, rename it, call it again. */
export function exampleProgram(language: CodeLanguage, names: Names): string {
  const syntax = syntaxes[language]
  const call = language === 'python' ? `print(${syntax.name})` : `console.log(${syntax.name});`
  return [
    syntax.declare(JSON.stringify(names.first)),
    call,
    syntax.assign(JSON.stringify(names.second)),
    call,
  ].join('\n')
}

export function printed(output: readonly Chunk[]): string {
  return output
    .filter((chunk) => chunk.stream === 'stdout')
    .map((chunk) => chunk.text)
    .join('')
}

export type PlayOutcome =
  | { readonly kind: 'match' | 'empty' | 'firstChanged' | 'different' }
  | { readonly kind: 'error'; readonly error: ErrorKind; readonly line: number | undefined }
  | { readonly kind: 'timeout' | 'outputLimit' | 'stopped' | 'unavailable' }
  | { readonly kind: 'invalid'; readonly reason: 'tooLong' | 'control' }

/**
 * What a finished run means for the challenge. Only an ok run whose output, apart from trailing
 * newlines, is exactly the two goal lines counts. Output alone says nothing about how it was written.
 */
export function judge(result: RunResult, names: Names): PlayOutcome {
  switch (result.status) {
    case 'ok': {
      const text = printed(result.output).replace(/\n+$/, '')
      if (text === `${names.first}\n${names.goal}`) return { kind: 'match' }
      if (text.trim() === '') return { kind: 'empty' }
      if (text.split('\n')[0] !== names.first) return { kind: 'firstChanged' }
      return { kind: 'different' }
    }
    case 'error':
      return {
        kind: 'error',
        error: errorKind(result.diagnostic),
        line: result.diagnostic.line,
      }
    case 'invalid':
      return { kind: 'invalid', reason: result.reason }
    case 'superseded':
    case 'stopped':
      return { kind: 'stopped' }
    case 'timeout':
    case 'outputLimit':
    case 'unavailable':
      return { kind: result.status }
  }
}

export type PlayRun = { readonly program: Program; readonly result: RunResult }

export type PlayState = {
  readonly language: CodeLanguage
  readonly drafts: Readonly<Record<CodeLanguage, string>>
  readonly phase: 'idle' | RunPhase
  // Printed so far by the run in progress.
  readonly live: readonly Chunk[]
  // The latest finished run in this language, kept apart from the draft so later edits show.
  readonly last: PlayRun | undefined
  // The latest run that ended without an error, still shown after a failed one.
  readonly lastOk: PlayRun | undefined
  // The code of the latest run that stopped with an error, until it runs cleanly, is restored
  // to the example, or the language changes.
  readonly broken: Program | undefined
}

export type PlayAction =
  | { readonly type: 'language'; readonly language: CodeLanguage }
  | { readonly type: 'edit'; readonly draft: string }
  | { readonly type: 'restore' }
  | { readonly type: 'start' }
  | { readonly type: 'phase'; readonly phase: RunPhase }
  | { readonly type: 'output'; readonly chunk: Chunk }
  | { readonly type: 'finish'; readonly run: PlayRun }

export function initialPlay(names: Names): PlayState {
  const drafts = Object.fromEntries(
    codeLanguages.map((language) => [language, exampleProgram(language, names)]),
  ) as Record<CodeLanguage, string>
  return {
    language: 'js',
    drafts,
    phase: 'idle',
    live: [],
    last: undefined,
    lastOk: undefined,
    broken: undefined,
  }
}

export function reducePlay(names: Names, state: PlayState, action: PlayAction): PlayState {
  switch (action.type) {
    case 'language':
      // The page stops the run first; results from another language are not this one's.
      return action.language === state.language
        ? state
        : {
            ...state,
            language: action.language,
            phase: 'idle',
            live: [],
            last: undefined,
            lastOk: undefined,
            broken: undefined,
          }
    case 'edit':
      return { ...state, drafts: { ...state.drafts, [state.language]: action.draft } }
    case 'restore':
      return {
        ...state,
        drafts: { ...state.drafts, [state.language]: exampleProgram(state.language, names) },
        broken: undefined,
      }
    case 'start':
      return { ...state, phase: 'loading', live: [] }
    case 'phase':
      return { ...state, phase: action.phase }
    case 'output':
      return { ...state, live: [...state.live, action.chunk] }
    case 'finish':
      return {
        ...state,
        phase: 'idle',
        live: [],
        last: action.run,
        lastOk: action.run.result.status === 'ok' ? action.run : state.lastOk,
        broken: brokenAfter(state.broken, action.run),
      }
  }
}

function brokenAfter(broken: Program | undefined, run: PlayRun): Program | undefined {
  if (run.result.status === 'error') return run.program
  if (run.result.status === 'ok') return undefined
  return broken
}

/**
 * Whether `run` is the learner fixing their own bug: the code last failed with a syntax or runtime
 * error, they changed it without restoring the example or switching language, and it now runs.
 */
export function fixesBug(state: PlayState, run: PlayRun): boolean {
  const { broken } = state
  return (
    broken !== undefined &&
    run.result.status === 'ok' &&
    run.program.language === broken.language &&
    run.program.source !== broken.source
  )
}

export function viewPlay(names: Names, state: PlayState) {
  const draft = state.drafts[state.language]
  const { last } = state
  return {
    draft,
    busy: state.phase !== 'idle',
    outcome: last && judge(last.result, names),
    // The shown result came from different code than the editor holds now.
    stale: last !== undefined && last.program.source !== draft,
    // A successful run to fall back on when the latest one failed.
    earlier: last && last.result.status !== 'ok' ? state.lastOk : undefined,
  }
}

export type PlayView = ReturnType<typeof viewPlay>

/** Everything a run printed, then its error, as plain text for the learner to share. */
export function resultText(result: RunResult): string {
  const text = result.output.map((chunk) => chunk.text).join('')
  if (result.status !== 'error') return text
  const { name, message, line } = result.diagnostic
  // Python's traceback already ends with the error; QuickJS reports it apart from the output.
  if (text.trimEnd().endsWith(`${name}: ${message}`.trimEnd())) return text
  return `${text}${text && !text.endsWith('\n') ? '\n' : ''}${name}: ${message}${line ? ` (line ${line})` : ''}`
}

type OkKind = 'match' | 'empty' | 'firstChanged' | 'different'

export type PlaygroundGuide = {
  readonly slug: 'playground'
  readonly locale: Locale
  readonly title: string
  readonly summary: string
  readonly goal: string
  readonly known: readonly string[]
  readonly unknown: readonly string[]
  readonly names: Names
  readonly intro: string
  readonly steps: readonly [string, string, string]
  readonly calls: Readonly<Record<CodeLanguage, string>>
  readonly editor: (language: string) => string
  readonly run: string
  readonly stop: string
  readonly restore: string
  readonly phase: {
    readonly loading: string
    readonly loadingPython: string
    readonly running: string
  }
  readonly notRun: string
  readonly stale: string
  readonly output: string
  readonly outputLabel: string
  readonly noOutput: string
  readonly earlier: string
  readonly tagLabel: (name: string | undefined) => string
  readonly ok: Readonly<Record<OkKind, string>>
  // After the challenge is cleared, any other output is free play, not a mistake.
  readonly free: string
  readonly hints: Readonly<Record<Exclude<OkKind, 'match'>, string>>
  readonly error: (line: number | undefined) => string
  readonly errorHints: Readonly<Record<ErrorKind, (line: number | undefined) => string>>
  readonly errorKinds: Readonly<Record<ErrorKind, string>>
  readonly stopped: string
  readonly timeout: (seconds: number) => string
  readonly outputLimit: (chars: number) => string
  readonly unavailable: string
  readonly invalid: Readonly<Record<'tooLong' | 'control', (chars: number) => string>>
  readonly success: string
  readonly limits: { readonly title: string; readonly items: readonly string[] }
  readonly sample: string
  // What the AI hears about a result: its kind only, never the code, output or error text.
  readonly observed: {
    readonly notRun: string
    readonly ok: Readonly<Record<OkKind, string>>
    readonly error: (kind: string, line: number | undefined) => string
    readonly timeout: string
    readonly outputLimit: string
    readonly stopped: string
    readonly unavailable: string
    readonly invalid: string
    readonly stale: string
  }
  readonly back: string
  readonly asks: readonly AiAsk[]
}

export function observedText(guide: PlaygroundGuide, view: PlayView): string {
  const o = guide.observed
  const { outcome } = view
  if (!outcome) return o.notRun
  const said = (() => {
    switch (outcome.kind) {
      case 'match':
      case 'empty':
      case 'firstChanged':
      case 'different':
        return o.ok[outcome.kind]
      case 'error':
        return o.error(guide.errorKinds[outcome.error], outcome.line)
      case 'timeout':
      case 'outputLimit':
      case 'stopped':
      case 'unavailable':
      case 'invalid':
        return o[outcome.kind]
    }
  })()
  return view.stale ? `${said} ${o.stale}` : said
}
