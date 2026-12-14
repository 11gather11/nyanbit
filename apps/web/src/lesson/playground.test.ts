import { describe, expect, it } from 'vite-plus/test'

import type { RunResult } from '../runtime/runner'
import {
  exampleProgram,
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
