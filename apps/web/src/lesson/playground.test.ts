import { describe, expect, it } from 'vite-plus/test'

import type { RunResult } from '../runtime/runner'
import {
  exampleProgram,
  fixesBug,
  initialPlay,
  judge,
  observedText,
  reducePlay,
  resultText,
  viewPlay,
  type PlayAction,
  type PlayState,
} from './playground'
import { playgroundEn } from './playground.en'
import { playgroundJa } from './playground.ja'
import { codeLanguages } from './practice'

const names = playgroundJa.names
const ok = (stdout: string): RunResult => ({
  status: 'ok',
  output: [{ stream: 'stdout', text: stdout }],
})
const play = (...actions: PlayAction[]): PlayState =>
  actions.reduce((state, action) => reducePlay(names, state, action), initialPlay(names))

describe('playground challenge', () => {
  it.each(codeLanguages)('starts %s with four lines: name, call, rename, call', (language) => {
    const lines = exampleProgram(language, names).split('\n')
    expect(lines).toHaveLength(4)
    expect(lines[0]).toContain('"もち"')
    expect(lines[2]).toContain('"きなこ"')
    expect(lines[1]).toBe(lines[3])
  })

  it('clears only on a run that ended well and printed exactly the two goal lines', () => {
    expect(judge(ok('もち\nたま\n'), names)).toEqual({ kind: 'match' })
    expect(judge(ok('もち\nたま'), names)).toEqual({ kind: 'match' })
    expect(judge(ok('もち\nたま\nたま\n'), names).kind).toBe('different')
    expect(judge(ok('もち\nきなこ\n'), names).kind).toBe('different')
    expect(judge(ok('たま\nたま\n'), names).kind).toBe('firstChanged')
    expect(judge(ok(''), names).kind).toBe('empty')
    const failedAfterPrinting: RunResult = {
      status: 'error',
      diagnostic: { kind: 'runtime', name: 'NameError', message: 'x', line: 3 },
      output: [{ stream: 'stdout', text: 'もち\nたま\n' }],
    }
    expect(judge(failedAfterPrinting, names)).toEqual({ kind: 'error', error: 'name', line: 3 })
    expect(
      judge({ status: 'timeout', output: [{ stream: 'stdout', text: 'もち\nたま\n' }] }, names),
    ).toEqual({ kind: 'timeout' })
  })

  it('tells apart the code in the editor from the code that produced the result', () => {
    const program = { language: 'js', source: exampleProgram('js', names) } as const
    const ran = play(
      { type: 'start' },
      { type: 'finish', run: { program, result: ok('もち\nきなこ\n') } },
    )
    expect(viewPlay(names, ran).stale).toBe(false)
    const edited = reducePlay(names, ran, { type: 'edit', draft: 'console.log("x")' })
    expect(viewPlay(names, edited).stale).toBe(true)
    expect(viewPlay(names, reducePlay(names, edited, { type: 'restore' })).stale).toBe(false)
  })

  it('keeps the last good output after a failed run, until the language changes', () => {
    const program = { language: 'js', source: 'x' } as const
    const good = { program, result: ok('もち\n') }
    const state = play(
      { type: 'finish', run: good },
      { type: 'finish', run: { program, result: { status: 'stopped', output: [] } } },
    )
    expect(viewPlay(names, state).earlier).toBe(good)
    const switched = reducePlay(names, state, { type: 'language', language: 'python' })
    expect(switched.last).toBeUndefined()
    expect(viewPlay(names, switched).earlier).toBeUndefined()
    expect(switched.drafts.python).toBe(exampleProgram('python', names))
  })

  it('tells the AI the kind of result, never the code, output or error text', () => {
    const secret = 'zq-unique-7'
    const program = { language: 'python', source: `print("${secret}")\nprint(${secret}x)` } as const
    const result: RunResult = {
      status: 'error',
      diagnostic: { kind: 'runtime', name: `${secret}Error`, message: secret, line: 2 },
      output: [{ stream: 'stdout', text: `${secret}\n` }],
    }
    const state = play(
      { type: 'language', language: 'python' },
      { type: 'edit', draft: program.source },
      { type: 'finish', run: { program, result } },
    )
    const said = observedText(playgroundJa, viewPlay(names, state))
    expect(said).toBe('エラーで止まった（種類: その他、2行目）')
    const edited = reducePlay(names, state, { type: 'edit', draft: `print("${secret}!")` })
    expect(observedText(playgroundEn, viewPlay(names, edited))).toBe(
      'Stopped with an error (kind: other, line 2) I have changed the code since and not run it yet.',
    )
    expect(resultText(result)).toBe(`${secret}\n${secret}Error: ${secret} (line 2)`)
  })
})

describe('fixing a bug', () => {
  const broken: RunResult = {
    status: 'error',
    diagnostic: { kind: 'syntax', name: 'SyntaxError', message: 'x', line: 1 },
    output: [],
  }
  const runOf = (state: PlayState, result: RunResult) => ({
    program: { language: state.language, source: state.drafts[state.language] },
    result,
  })
  // Runs the editor's code with `result`, as the page does.
  const ran = (state: PlayState, result: RunResult) =>
    reducePlay(names, state, { type: 'finish', run: runOf(state, result) })
  const failed = ran(play({ type: 'edit', draft: 'let catName = ' }), broken)

  it('counts an edited program that runs after a syntax or runtime error', () => {
    const edited = reducePlay(names, failed, { type: 'edit', draft: 'console.log(1)' })
    expect(fixesBug(edited, runOf(edited, ok('1\n')))).toBe(true)
  })

  it('does not count running the same code again, or a run that still fails', () => {
    expect(fixesBug(failed, runOf(failed, ok('')))).toBe(false)
    const edited = reducePlay(names, failed, { type: 'edit', draft: 'x(' })
    expect(fixesBug(edited, runOf(edited, broken))).toBe(false)
  })

  it('does not count restoring the example or switching language', () => {
    const restored = reducePlay(names, failed, { type: 'restore' })
    expect(fixesBug(restored, runOf(restored, ok('もち\nきなこ\n')))).toBe(false)
    const switched = reducePlay(names, failed, { type: 'language', language: 'python' })
    expect(fixesBug(switched, runOf(switched, ok('もち\nきなこ\n')))).toBe(false)
  })

  it('needs an error first: a working program that is edited again is no fix', () => {
    const working = ran(play(), ok('もち\nきなこ\n'))
    const edited = reducePlay(names, working, { type: 'edit', draft: 'console.log(2)' })
    expect(fixesBug(edited, runOf(edited, ok('2\n')))).toBe(false)
  })
})
