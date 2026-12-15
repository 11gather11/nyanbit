import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'

import { aiPrompt, helpAsks, type AiContext } from '../lesson/ai'
import type { RunResult } from '../runtime/runner'
import { workshops, type WorkshopGuide } from './guides'
import {
  exerciseProgram,
  explanations,
  initialWorkshop,
  nextProbe,
  reduceWorkshop,
  viewExercise,
  type WorkshopAction,
  type WorkshopState,
} from './model'
import { observedText, workshopMarkdown } from './text'
import { workshopUi } from './ui'
import { WorkshopPage } from './WorkshopPage'

const guide = (slug: string, locale = 'ja') => {
  const found = workshops.find((g) => g.slug === slug && g.locale === locale)
  if (!found) throw new Error(slug)
  return found
}
const play = (g: WorkshopGuide, ...actions: WorkshopAction[]): WorkshopState =>
  actions.reduce(
    (state, action) => reduceWorkshop(g.lesson, g.locale, state, action),
    initialWorkshop(g.lesson, g.locale),
  )
const ok = (stdout: string): RunResult => ({
  status: 'ok',
  output: [{ stream: 'stdout', text: stdout }],
})
const finish = (g: WorkshopGuide, state: WorkshopState, result: RunResult): WorkshopAction => ({
  type: 'finish',
  target: 'exercise',
  run: {
    program: exerciseProgram(g.lesson, g.locale, state.language, state.drafts[state.language]),
    result,
  },
})

describe('the twelve workshops', () => {
  it('cover six topics in Japanese and English, each with its own title', () => {
    expect(workshops.map((g) => `${g.locale}/${g.slug}`)).toEqual(
      ['ja', 'en'].flatMap((locale) =>
        ['data-types', 'loops', 'functions', 'arrays', 'objects', 'debugging'].map(
          (s) => `${locale}/${s}`,
        ),
      ),
    )
    expect(new Set(workshops.map((g) => g.title)).size).toBe(12)
    for (const g of workshops) expect(g.summary.length).toBeGreaterThan(20)
  })
})

describe('the exercise state', () => {
  const loops = guide('loops')

  it('climbs the hint ladder only while new attempts get the same hint, and starts over on another', () => {
    const at = (state: WorkshopState) => [state.stuck.hint, state.stuck.runs]
    const run = (state: WorkshopState, draft: string, stdout: string) => {
      const edited = reduceWorkshop(loops.lesson, 'ja', state, { type: 'edit', draft })
      return reduceWorkshop(loops.lesson, 'ja', edited, finish(loops, edited, ok(stdout)))
    }
    const once = run(play(loops), 'a', 'なでなで\nごろごろ\n')
    expect(at(once)).toEqual(['once', 1])
    expect(at(run(once, 'a', 'なでなで\nごろごろ\n'))).toEqual(['once', 1])
    const twice = run(once, 'b', 'なでなで\nごろごろ\n')
    expect(at(twice)).toEqual(['once', 2])
    const other = run(twice, 'c', 'なでなで\nなでなで\nなでなで\nなでなで\nごろごろ\n')
    expect(at(other)).toEqual(['tooMany', 1])
    const passed = run(other, 'd', 'なでなで\nなでなで\nなでなで\nごろごろ\n')
    expect(at(passed)).toEqual([undefined, 0])
    expect(viewExercise(loops.lesson, 'ja', passed).judged).toMatchObject({
      all: false,
      unchecked: true,
    })
  })

  describe('probes', () => {
    const draft = 'let times = 3;\nfor (let i = 0; i < times; i++) {\n  console.log("なでなで");\n}'
    const usual = play(loops, { type: 'edit', draft })
    const ran = finish(loops, usual, ok('なでなで\nなでなで\nなでなで\nごろごろ\n'))
    if (ran.type !== 'finish') throw new Error('finish')
    const withProbes = (...probes: RunResult[]) =>
      reduceWorkshop(loops.lesson, 'ja', usual, { ...ran, run: { ...ran.run, probes } })
    const view = (state: WorkshopState) => viewExercise(loops.lesson, 'ja', state)

    it('run the learner’s own code with only the first times value changed, one at a time', () => {
      expect(nextProbe(loops.lesson, 'ja', ran.run)?.program.source).toBe(
        draft.replace('times = 3', 'times = 0'),
      )
      const first = { ...ran.run, probes: [ok('ごろごろ\n')] }
      expect(nextProbe(loops.lesson, 'ja', first)?.program.source).toBe(
        draft.replace('times = 3', 'times = 5'),
      )
      expect(nextProbe(loops.lesson, 'ja', { ...first, probes: [ok('ごろごろ\n'), ok('')] })).toBe(
        undefined,
      )
    })

    it('clear the exercise only once every probe passes, and show what each checked', () => {
      const done = withProbes(ok('ごろごろ\n'), ok(`${'なでなで\n'.repeat(5)}ごろごろ\n`))
      expect(view(done).judged?.all).toBe(true)
      expect(view(done).checks.slice(-2)).toEqual([
        { label: 'times を 0 にしても合う', state: 'pass' },
        { label: 'times を 5 にしても合う', state: 'pass' },
      ])
    })

    it('stop at a failing probe, name it and give its hint, leaving the rest unknown', () => {
      const failed = withProbes(ok('なでなで\nなでなで\nなでなで\nごろごろ\n'))
      expect(view(failed).judged).toMatchObject({
        all: false,
        hint: 'fixed',
        failed: 'times を 0 にしても合う',
      })
      expect(
        view(failed)
          .checks.slice(-2)
          .map((check) => check.state),
      ).toEqual(['fail', 'wait'])
      expect(failed.stuck).toEqual({ hint: 'fixed', runs: 1 })
      if (!failed.last) throw new Error('last')
      expect(nextProbe(loops.lesson, 'ja', failed.last)).toBeUndefined()
    })

    it('never clear on a probe that was stopped or could not run', () => {
      for (const status of ['stopped', 'superseded', 'unavailable'] as const) {
        const result = (
          status === 'unavailable' ? { status, reason: 'boot', output: [] } : { status, output: [] }
        ) satisfies RunResult
        const cut = withProbes(result)
        expect(view(cut).judged).toMatchObject({ all: false, unchecked: true, hint: undefined })
        if (!cut.last) throw new Error('last')
        expect(nextProbe(loops.lesson, 'ja', cut.last)).toBeUndefined()
      }
    })

    it('do not run when the usual run fails', () => {
      const wrong = finish(loops, usual, ok('なでなで\nごろごろ\n'))
      if (wrong.type !== 'finish') throw new Error('finish')
      expect(nextProbe(loops.lesson, 'ja', wrong.run)).toBeUndefined()
      expect(view(reduceWorkshop(loops.lesson, 'ja', usual, wrong)).checks.slice(-2)).toEqual([
        { label: 'times を 0 にしても合う', state: 'wait' },
        { label: 'times を 5 にしても合う', state: 'wait' },
      ])
    })
  })

  it('marks a result stale once the code changes, and judges it against the code that ran', () => {
    const debugging = guide('debugging')
    const start = play(debugging)
    const ran = reduceWorkshop(
      debugging.lesson,
      'ja',
      start,
      finish(debugging, start, ok('▶ AIが試した場面\nもちにおやつ\n')),
    )
    expect(viewExercise(debugging.lesson, 'ja', ran).stale).toBe(false)
    const edited = reduceWorkshop(debugging.lesson, 'ja', ran, { type: 'edit', draft: 'x\ny\nz' })
    const view = viewExercise(debugging.lesson, 'ja', edited)
    expect(view.stale).toBe(true)
    expect(view.judged?.passed[0]).toBe(true)
  })

  it('forgets results from another language, but keeps each language’s draft and the prediction', () => {
    const state = play(
      loops,
      { type: 'choose', choice: 'four' },
      { type: 'edit', draft: 'mine' },
      { type: 'language', language: 'python' },
    )
    expect(state.choice).toBe('four')
    expect(state.last).toBeUndefined()
    expect(state.drafts.js).toBe('mine')
    expect(state.drafts.python).toBe(loops.lesson.starter('python', 'ja'))
  })

  it('runs the learner’s lines first, so their line numbers stay as written', () => {
    const functions = guide('functions')
    const program = exerciseProgram(functions.lesson, 'ja', 'js', 'a\nb')
    expect(program.source.split('\n').slice(0, 2)).toEqual(['a', 'b'])
    expect(program.source).toContain('care("きなこ");')
  })
})

describe('what an AI is told', () => {
  it('names only the kind of result, never the code, output or error text', () => {
    const g = guide('objects', 'en')
    const secret = 'zq-unique-7'
    const state = play(g, {
      type: 'edit',
      draft: `function introduce(cat) { console.log("${secret}") }`,
    })
    const result: RunResult = {
      status: 'error',
      diagnostic: { kind: 'runtime', name: `${secret}Error`, message: secret, line: 2 },
      output: [{ stream: 'stdout', text: `${secret}\n` }],
    }
    const after = reduceWorkshop(g.lesson, 'en', state, finish(g, state, result))
    const said = observedText(g, after, viewExercise(g.lesson, 'en', after))
    expect(said).toBe('Stopped with an error (kind: other, line 2)')
    const ok2 = reduceWorkshop(g.lesson, 'en', after, finish(g, after, ok(`▶ Mochi\n${secret}\n`)))
    expect(observedText(g, ok2, viewExercise(g.lesson, 'en', ok2))).toBe(
      'Ran to the end; 0 of 2 checks came out as expected',
    )
  })

  it('keeps hints, explanations and the finished lesson out of the material behind a hint request', () => {
    const g = guide('data-types')
    const hidden = workshopMarkdown(g, false)
    for (const explain of explanations(g.text)) expect(hidden).not.toContain(explain)
    expect(hidden).not.toContain(g.text.success)
    for (const ladder of Object.values<readonly string[]>(g.text.hints))
      for (const hint of ladder) expect(hidden).not.toContain(hint)
    expect(hidden).toContain(g.text.question)
    for (const explain of explanations(g.text)) expect(workshopMarkdown(g)).toContain(explain)

    const context: AiContext = {
      locale: 'ja',
      activity: g.slug,
      title: g.title,
      path: '/ja/lessons/data-types/',
      goal: g.text.goal,
      now: 'now',
      observed: undefined,
      known: g.text.known,
      unknown: g.text.unknown,
      code: { language: 'JavaScript', fence: 'js', unit: 'program', draft: 'let secretDraft = 1' },
      material: (answers) => workshopMarkdown(g, answers),
    }
    const hint = helpAsks('ja').find((ask) => ask.id === 'hint')
    if (!hint) throw new Error('hint')
    const prompt = aiPrompt(context, hint, { shareDraft: false })
    expect(prompt).not.toContain('secretDraft')
    for (const explain of explanations(g.text)) expect(prompt).not.toContain(explain)
  })
})

describe('the page without JavaScript', () => {
  it.each(workshops)('$locale/$slug renders the lesson and every language’s code as text', (g) => {
    const text = textOf(renderToString(<WorkshopPage guide={g} />))
    const plain = (rich: string) => rich.replaceAll('`', '')
    expect(text).toContain(g.title)
    expect(text).toContain(plain(g.text.question))
    for (const language of ['js', 'ts', 'python'] as const) {
      expect(text).toContain(g.lesson.sample(language, g.locale))
      expect(text).toContain(g.lesson.starter(language, g.locale))
    }
    // The explanation gives the prediction away, so it waits behind a summary the reader opens.
    const summary = text.indexOf(workshopUi[g.locale].md.answers)
    expect(summary).toBeGreaterThan(0)
    for (const explain of explanations(g.text))
      expect(text.indexOf(plain(explain))).toBeGreaterThan(summary)
  })
})

function textOf(html: string): string {
  return html
    .replace(/<style>[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, '')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&amp;', '&')
}
