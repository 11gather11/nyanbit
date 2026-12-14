import { describe, expect, it } from 'vite-plus/test'

import { codeLanguages } from '../lesson/practice'
import { realRun } from '../workshop/engine.testkit'
import { experimentMarkdown } from './doc'
import {
  initialLoopCount,
  loopCountOutcome,
  reduceLoopCount,
  type LoopCountEvent,
} from './loopCount'
import {
  initialLoopNotify,
  loopNotifyOutcome,
  notifyCode,
  notifyPlan,
  reduceLoopNotify,
  type LoopNotifyEvent,
} from './loopNotify'
import { loopNotifyEn, loopNotifyJa } from './loopNotify.text'
import {
  initialLoopScope,
  loopScopeOutcome,
  reduceLoopScope,
  scopeCode,
  scopePlan,
  type LoopScopeEvent,
} from './loopScope'
import { loopScopeEn, loopScopeJa } from './loopScope.text'
import { loopScopeStatus } from './LoopScopePlay'
import { repeatCode, repeatTrace, timesRun, type RepeatPlan } from './repeat'

const run = <S, E>(reduce: (state: S, event: E) => S, initial: S, events: readonly E[]) =>
  events.reduce(reduce, initial)

const plan = (count: number, purr: 'inside' | 'after'): RepeatPlan<'pet' | 'purr'> => ({
  count,
  steps: [
    { action: 'pet', scope: 'inside' },
    { action: 'purr', scope: purr },
  ],
})

describe('repeat model', () => {
  it('runs inside steps once per round and after steps once at the end', () => {
    expect(repeatTrace(plan(2, 'inside')).map((e) => [e.action, e.round])).toEqual([
      ['pet', 1],
      ['purr', 1],
      ['pet', 2],
      ['purr', 2],
    ])
    expect(repeatTrace(plan(3, 'after')).map((e) => [e.action, e.round])).toEqual([
      ['pet', 1],
      ['pet', 2],
      ['pet', 3],
      ['purr', undefined],
    ])
  })

  it('still runs what is after the repeat when the count is zero', () => {
    const trace = repeatTrace(plan(0, 'after'))
    expect(timesRun(trace, 'pet')).toBe(0)
    expect(timesRun(trace, 'purr')).toBe(1)
  })

  const names = { count: 'times', calls: { pet: 'pet', purr: 'purr' } } as const

  it.each(codeLanguages)('runs both diagrams in %s in the order shown', async (language) => {
    const actions =
      language === 'python'
        ? [
            'def pet(): print("pet")',
            'def purr(): print("purr")',
            'def tidy_photo(): print("tidy")',
            'def notify_done(): print("notify")',
          ]
        : [
            'function pet(){ console.log("pet") }',
            'function purr(){ console.log("purr") }',
            'function tidyPhoto(){ console.log("tidy") }',
            'function notifyDone(){ console.log("notify") }',
          ]
    for (const scope of ['inside', 'after'] as const) {
      const examples = [
        { code: scopeCode(language, scope), trace: repeatTrace(scopePlan(scope)) },
        ...[0, 1, 3, 5].map((count) => ({
          code: notifyCode(language, count, scope),
          trace: repeatTrace(notifyPlan(count, scope)),
        })),
      ]
      for (const { code, trace } of examples) {
        const result = await realRun(language, [...actions, ...code.lines].join('\n'))
        expect(result.status).toBe('ok')
        expect(result.output.map((chunk) => chunk.text).join('')).toBe(
          trace.map((event) => event.action + '\n').join(''),
        )
      }
    }
  })

  it('frames exactly the lines the repeat encloses, in every language', () => {
    expect(repeatCode('js', plan(3, 'after'), names)).toEqual({
      lines: ['let times = 3;', 'for (let i = 1; i <= times; i++) {', '  pet();', '}', 'purr();'],
      firstLoopLine: 2,
      lastLoopLine: 4,
      lineOf: { pet: 3, purr: 5 },
    })
    expect(repeatCode('python', plan(3, 'inside'), names)).toEqual({
      lines: ['times = 3', 'for i in range(1, times + 1):', '    pet()', '    purr()'],
      firstLoopLine: 2,
      lastLoopLine: 4,
      lineOf: { pet: 3, purr: 4 },
    })
    expect(notifyCode('python', 5, 'after').lines).toEqual([
      'photos = 5',
      'for i in range(1, photos + 1):',
      '    tidy_photo()',
      'notify_done()',
    ])
  })
})

describe('loop count', () => {
  const go = (...events: LoopCountEvent[]) => run(reduceLoopCount, initialLoopCount, events)
  const byHand: LoopCountEvent[] = [{ type: 'pet' }, { type: 'pet' }, { type: 'pet' }]

  it('moves on only after three pets by hand, then a hundred imagined', () => {
    expect(loopCountOutcome(go({ type: 'pet' }, { type: 'imagine' }))).toBe('petting')
    expect(loopCountOutcome(go(...byHand))).toBe('byHandDone')
    expect(loopCountOutcome(go(...byHand, { type: 'imagine' }))).toBe('imagine')
  })

  it('names the loop only after the learner asks with two different counts', () => {
    const asking = go(...byHand, { type: 'imagine' }, { type: 'toAsk' })
    expect(loopCountOutcome(asking)).toBe('ask')
    const once = run(reduceLoopCount, asking, [{ type: 'run' }])
    expect(loopCountOutcome(once)).toBe('ranOnce')
    expect(loopCountOutcome(run(reduceLoopCount, once, [{ type: 'run' }]))).toBe('sameCount')
    const changed = run(reduceLoopCount, once, [{ type: 'count', count: 100 }, { type: 'run' }])
    expect(loopCountOutcome(changed)).toBe('done')
  })
})

describe('loop scope', () => {
  const go = (...events: LoopScopeEvent[]) => run(reduceLoopScope, initialLoopScope, events)

  it('asks for a guess before every run, and clears only with both places predicted', () => {
    expect(loopScopeOutcome(go({ type: 'run' }))).toBe('unpredicted')
    const inside = go({ type: 'guess', guess: 3 }, { type: 'run' })
    expect(loopScopeOutcome(inside)).toBe('insideHit')
    expect(loopScopeOutcome(run(reduceLoopScope, inside, [{ type: 'run' }]))).toBe('unpredicted')

    const both = run(reduceLoopScope, inside, [
      { type: 'move', purr: 'after' },
      { type: 'guess', guess: 1 },
      { type: 'run' },
    ])
    expect(loopScopeOutcome(both)).toBe('done')
    expect(both.shown.inside?.purrs).toBe(3)
    expect(both.shown.after?.purrs).toBe(1)
  })

  it('makes the hint more specific with each wrong guess in a row, never naming the count', () => {
    const once = go({ type: 'guess', guess: 1 }, { type: 'run' })
    const twice = run(reduceLoopScope, once, [{ type: 'guess', guess: 0 }, { type: 'run' }])
    for (const guide of [loopScopeJa, loopScopeEn]) {
      const first = loopScopeStatus(guide, once).hint
      const second = loopScopeStatus(guide, twice).hint
      expect(first).toBe(guide.hints.miss[0])
      expect(second).toBe(guide.hints.miss[1])
      for (const hint of guide.hints.miss) expect(hint).not.toContain(guide.guessOption(3))
    }
  })

  it('gives the AI the code but not the trace or the counts before an answer is asked for', () => {
    for (const guide of [loopScopeJa, loopScopeEn]) {
      const hidden = experimentMarkdown(guide, false)
      expect(hidden).toContain(scopeCode('python', 'inside').lines.join('\n'))
      expect(hidden).not.toContain(guide.traceTitle)
    }
  })
})

describe('loop notify', () => {
  const go = (...events: LoopNotifyEvent[]) => run(reduceLoopNotify, initialLoopNotify, events)

  it('starts with three notices for three photos', () => {
    const first = go({ type: 'run' })
    expect(loopNotifyOutcome(first)).toBe('tooMany')
    expect(first.results.inside[3]).toBe(3)
  })

  it('does not count one photo inside the loop as a fix', () => {
    const lucky = go({ type: 'photos', photos: 1 }, { type: 'run' })
    expect(loopNotifyOutcome(lucky)).toBe('onePhoto')
    const stillWrong = run(reduceLoopNotify, lucky, [
      { type: 'photos', photos: 5 },
      { type: 'run' },
    ])
    expect(loopNotifyOutcome(stillWrong)).toBe('tooMany')
  })

  it('clears once the notice after the loop sends one for a second photo count', () => {
    const fixed = go({ type: 'run' }, { type: 'move', notify: 'after' }, { type: 'run' })
    expect(loopNotifyOutcome(fixed)).toBe('oneNotice')
    const verified = run(reduceLoopNotify, fixed, [{ type: 'photos', photos: 5 }, { type: 'run' }])
    expect(loopNotifyOutcome(verified)).toBe('done')
  })

  it('keeps the fixed code and the place out of hints and hint material', () => {
    for (const guide of [loopNotifyJa, loopNotifyEn]) {
      for (const hint of guide.hints.tooMany) expect(hint).not.toContain(guide.scopeLabels.after)
      const hidden = experimentMarkdown(guide, false)
      expect(hidden).not.toContain(notifyCode('js', 3, 'after').lines.join('\n'))
      expect(experimentMarkdown(guide)).toContain(notifyCode('js', 3, 'after').lines.join('\n'))
    }
  })
})
