import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { transform } from 'sucrase'
import { describe, expect, it } from 'vite-plus/test'

import { locales } from '../lesson/types'
import {
  branchLine,
  conditionCode,
  conditionPrograms,
  conditionsOutcome,
  initialConditions,
  reduceConditions,
  type ConditionsEvent,
} from './conditions'
import {
  caseView,
  counterexampleCode,
  counterexampleOutcome,
  fits,
  initialCounterexample,
  nameLength,
  operators,
  reduceCounterexample,
  shouldFit,
  suggested,
  type CounterexampleEvent,
  type CounterexampleState,
} from './counterexample'
import { counterexampleEn, counterexampleJa } from './counterexample.text'
import { experimentMarkdown, experiments, ExperimentPage } from './index'
import { initialIo, ioOutcome, reduceIo, type IoEvent } from './inputOutput'
import { initialSave, reduceSave, saveOutcome, type SaveEvent } from './save'
import { initialStateLab, reduceStateLab, stateOutcome, type StateEvent } from './stateLab'
import { experimentSlugs } from './types'

const run = <S, E>(reduce: (state: S, event: E) => S, initial: S, events: readonly E[]) =>
  events.reduce(reduce, initial)

describe('catalog', () => {
  it('has every experiment in both languages', () => {
    for (const slug of experimentSlugs) {
      expect(experiments.filter((guide) => guide.slug === slug).map((g) => g.locale)).toEqual([
        ...locales,
      ])
    }
  })
})

describe('input and output', () => {
  const io = (...events: IoEvent[]) => run(reduceIo, initialIo, events)

  it('does nothing on a press before a prediction', () => {
    const state = io({ type: 'press', input: 'bell' })
    expect(state.last).toBeUndefined()
    expect(ioOutcome(state)).toBe('unpredicted')
  })

  it('starts wired against the order, so the first bell lights the lamp', () => {
    const state = io({ type: 'predict', output: 'speaker' }, { type: 'press', input: 'bell' })
    expect(state.last).toEqual({ input: 'bell', action: 'light', predicted: 'speaker' })
    expect(ioOutcome(state)).toBe('wrongWire')
  })

  it('counts a control only when it is wired as ordered and predicted', () => {
    const rewired = io({ type: 'wire', input: 'bell', action: 'meow' })
    expect(
      ioOutcome(
        run(reduceIo, rewired, [
          { type: 'predict', output: 'lamp' },
          { type: 'press', input: 'bell' },
        ]),
      ),
    ).toBe('wrongGuess')

    const bell = run(reduceIo, rewired, [
      { type: 'predict', output: 'speaker' },
      { type: 'press', input: 'bell' },
    ])
    expect(ioOutcome(bell)).toBe('half')
    // Rewiring takes back what the bell showed.
    expect(reduceIo(bell, { type: 'wire', input: 'bell', action: 'jump' }).proved.bell).toBe(false)

    const done = run(reduceIo, bell, [
      { type: 'wire', input: 'lever', action: 'light' },
      { type: 'predict', output: 'lamp' },
      { type: 'press', input: 'lever' },
    ])
    expect(ioOutcome(done)).toBe('done')
  })
})

describe('state', () => {
  const lab = (...events: StateEvent[]) => run(reduceStateLab, initialStateLab, events)
  const pressLamp = (result: 'on' | 'off'): StateEvent[] => [
    { type: 'predictLamp', result },
    { type: 'press', device: 'lamp' },
  ]
  const pressJar = (result: 'snack' | 'empty'): StateEvent[] => [
    { type: 'predictJar', result },
    { type: 'press', device: 'jar' },
  ]

  it('gives the same lamp press a different result from each state', () => {
    const state = lab(...pressLamp('on'), ...pressLamp('on'))
    expect(state.history.map((press) => press.result)).toEqual(['on', 'off'])
    expect(state.proved).toMatchObject({ fromOff: true, fromOn: false })
    expect(stateOutcome(state)).toBe('lampMiss')
  })

  it('gives nothing once the jar is empty, and needs that predicted to clear', () => {
    const lamp = [...pressLamp('on'), ...pressLamp('off')]
    const emptied = lab(...lamp, ...pressJar('snack'), ...pressJar('snack'))
    expect(emptied.jar.left).toBe(0)
    expect(stateOutcome(run(reduceStateLab, emptied, pressJar('snack')))).toBe('jarMiss')
    expect(stateOutcome(run(reduceStateLab, emptied, pressJar('empty')))).toBe('done')
  })

  it('refills the jar for another try', () => {
    const emptied = lab(...pressJar('snack'), ...pressJar('snack'), { type: 'refill' })
    expect(emptied.jar.left).toBe(2)
  })
})

describe('save', () => {
  const save = (...events: SaveEvent[]) => run(reduceSave, initialSave, events)

  it('loses a change that was not saved when the app is reopened', () => {
    const state = save(
      { type: 'choose', toy: 'yarn' },
      { type: 'predict', toy: 'yarn' },
      { type: 'reopen' },
    )
    expect(state.screen).toBe('ball')
    expect(saveOutcome(state)).toBe('lostMiss')
    expect(state.proved.lost).toBe(false)
  })

  it('clears once the loss and the kept save were both predicted', () => {
    const lost = save(
      { type: 'choose', toy: 'yarn' },
      { type: 'predict', toy: 'ball' },
      { type: 'reopen' },
    )
    expect(saveOutcome(lost)).toBe('lostHit')
    const kept = run(reduceSave, lost, [
      { type: 'choose', toy: 'wand' },
      { type: 'save' },
      { type: 'predict', toy: 'wand' },
      { type: 'reopen' },
    ])
    expect(kept.screen).toBe('wand')
    expect(saveOutcome(kept)).toBe('done')
  })

  it('does not count reopening with nothing newly saved as keeping a change', () => {
    const state = save({ type: 'predict', toy: 'ball' }, { type: 'reopen' })
    expect(saveOutcome(state)).toBe('unchanged')
    expect(state.proved.kept).toBe(false)
  })
})

describe('conditions', () => {
  const calls = (source: string) => {
    const ran: string[] = []
    const stub = (name: string) => () => ran.push(name)
    new Function('feed', 'play', 'nap', 'walk', source)(
      stub('feed'),
      stub('play'),
      stub('nap'),
      stub('walk'),
    )
    return ran
  }

  it.each(['js', 'ts'] as const)(
    'shows %s code that really runs only the branch the lesson says',
    (language) => {
      for (const program of conditionPrograms) {
        for (const value of [true, false]) {
          const lines = conditionCode(language, program, value)
          const source =
            language === 'ts'
              ? transform(lines.join('\n'), { transforms: ['typescript'] }).code
              : lines.join('\n')
          const line = lines[branchLine[value ? 'match' : 'otherwise'] - 1] ?? ''
          expect(calls(source)).toEqual([line.trim().replace('();', '')])
        }
      }
    },
  )

  it('puts the Python branches on the same lines', () => {
    const lines = conditionCode('python', 'meal', false)
    expect(lines[branchLine.match - 1]).toBe('    feed()')
    expect(lines[branchLine.otherwise - 1]).toBe('    play()')
    expect(lines[0]).toBe('hungry = False')
  })

  it('needs both cases and the rainy day predicted to clear', () => {
    const go = (...events: ConditionsEvent[]) => run(reduceConditions, initialConditions, events)
    expect(conditionsOutcome(go({ type: 'run' }))).toBe('unpredicted')
    const hungry = go({ type: 'predict', branch: 'otherwise' }, { type: 'run' })
    expect(conditionsOutcome(hungry)).toBe('miss')

    const both = go(
      { type: 'predict', branch: 'match' },
      { type: 'run' },
      { type: 'set', value: false },
      { type: 'predict', branch: 'otherwise' },
      { type: 'run' },
    )
    expect(conditionsOutcome(both)).toBe('transfer')
    const done = run(reduceConditions, both, [
      { type: 'program', program: 'weather' },
      { type: 'predict', branch: 'match' },
      { type: 'run' },
    ])
    expect(conditionsOutcome(done)).toBe('done')
  })
})

describe('counterexample', () => {
  const guides = [counterexampleJa, counterexampleEn]

  it.each(guides.map((g) => [g.locale, g] as const))(
    'has exactly one name in %s that the suggested code gets wrong',
    (_, guide) => {
      const wrong = guide.names.filter(
        (name) => fits(suggested, nameLength(name)) !== shouldFit(nameLength(name)),
      )
      expect(wrong).toHaveLength(1)
      expect(nameLength(wrong[0] ?? '')).toBe(5)
    },
  )

  it('shows JavaScript and TypeScript that agree with the lesson for every name', () => {
    for (const operator of operators) {
      for (const language of ['js', 'ts'] as const) {
        const code = counterexampleCode(language, operator).join('\n')
        const js = language === 'ts' ? transform(code, { transforms: ['typescript'] }).code : code
        const fitsTag = new Function('name', `${js}\nreturn fitsTag(name)`)
        for (const name of [...counterexampleJa.names, ...counterexampleEn.names]) {
          const got: unknown = fitsTag(name)
          expect(got, `${language} ${operator} ${name}`).toBe(fits(operator, nameLength(name)))
        }
      }
    }
  })

  const names = counterexampleJa.names
  const go = (state: CounterexampleState, ...events: CounterexampleEvent[]) =>
    run(reduceCounterexample, state, events)
  const test = (name: string): CounterexampleEvent[] => [
    { type: 'expect', name, fits: shouldFit(nameLength(name)) },
    { type: 'run', name },
  ]

  it('finds the flaw, marks old runs stale after a fix, and clears once all pass again', () => {
    expect(counterexampleOutcome(go(initialCounterexample, ...test('たま')), names)).toBe('passing')
    const found = go(initialCounterexample, ...test('マシュマロ'))
    expect(found.found).toBe('マシュマロ')
    expect(counterexampleOutcome(found, names)).toBe('found')

    const fixed = go(found, { type: 'operator', operator: '<=' })
    expect(caseView(fixed, 'マシュマロ').kind).toBe('stale')
    expect(counterexampleOutcome(fixed, names)).toBe('fixing')

    const verified = go(fixed, ...names.flatMap(test))
    expect(counterexampleOutcome(verified, names)).toBe('done')
    expect(counterexampleOutcome(go(verified, { type: 'operator', operator: '>' }), names)).toBe(
      'fixing',
    )
  })

  it('does not count a disagreement that comes from misreading the rule', () => {
    const state = go(
      initialCounterexample,
      { type: 'expect', name: 'ちゃちゃまる', fits: true },
      { type: 'run', name: 'ちゃちゃまる' },
    )
    expect(state.found).toBeUndefined()
    expect(counterexampleOutcome(state, names)).toBe('wrongRule')
  })

  it('compares the result with the request even if the prediction is also wrong', () => {
    const name = 'マシュマロ'
    const rejected = go(
      initialCounterexample,
      { type: 'expect', name, fits: false },
      { type: 'run', name },
    )
    expect(caseView(rejected, name)).toMatchObject({ kind: 'fail', expected: false, fits: false })
    expect(rejected.found).toBeUndefined()
    const fixed = go(
      rejected,
      ...test(name),
      { type: 'operator', operator: '<=' },
      ...names.flatMap(test),
    )
    const edited = go(fixed, { type: 'expect', name, fits: false })
    expect(caseView(edited, name).kind).toBe('stale')
    expect(counterexampleOutcome(edited, names)).toBe('fixing')
    const rerun = go(edited, { type: 'run', name })
    expect(caseView(rerun, name)).toMatchObject({ kind: 'pass', expected: false, fits: true })
    expect(counterexampleOutcome(rerun, names)).toBe('wrongRule')
    expect(counterexampleOutcome(go(rerun, ...test('たま')), names)).not.toBe('done')
  })

  it('asks for an expectation before a run', () => {
    const state = go(initialCounterexample, { type: 'run', name: 'たま' })
    expect(state.results).toEqual({})
    expect(counterexampleOutcome(state, names)).toBe('unexpected')
  })
})

describe.each(experiments.map((guide) => [`${guide.locale}/${guide.slug}`, guide] as const))(
  '%s',
  (_, guide) => {
    it('keeps how each try turns out out of the hint material', () => {
      const full = experimentMarkdown(guide)
      const hidden = experimentMarkdown(guide, false)
      const outcomes = guide.locale === 'ja' ? '## 試した結果' : '## What happens'
      expect(full).toContain(outcomes)
      expect(hidden).not.toContain(outcomes)
      expect(hidden).not.toContain(guide.stages.done.say)
      expect(full).not.toMatch(/undefined|\[object /)
    })

    it('renders its whole text on the server, before any script runs', () => {
      const html = renderToString(createElement(ExperimentPage, { guide }))
      expect(html).toContain('id="manuscript"')
      expect(html).toContain(guide.project.title)
      expect(html).not.toMatch(/undefined|\[object /)
    })
  },
)
