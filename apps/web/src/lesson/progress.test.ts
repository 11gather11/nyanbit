import { describe, expect, it } from 'vite-plus/test'

import { initialProgress, reduceProgress, savedProgress, viewProgress } from './progress'
import { variablesJa } from './variables.ja'

function linesAt(stepId: string) {
  const index = variablesJa.steps.findIndex((step) => step.id === stepId)
  return viewProgress(variablesJa, { ...initialProgress, index }).lines
}

describe('line status', () => {
  it('points a prediction at the lines still to run, never at one that already ran', () => {
    expect(linesAt('predict')).toEqual(['current', 'target'])
    expect(linesAt('toyPredict')).toEqual(['target', 'target'])
  })

  it('does not mark a line to predict when the question is which line to change', () => {
    expect(linesAt('pickLine')).toEqual(['ran', 'current'])
  })

  it('leaves lines unmarked when nothing is being asked', () => {
    expect(linesAt('hello')).toEqual(['waiting', 'waiting'])
    expect(linesAt('run2')).toEqual(['ran', 'current'])
  })
})

describe('resuming a lesson', () => {
  const at = (id: string) => variablesJa.steps.findIndex((step) => step.id === id)
  const resume = (saved: unknown) =>
    reduceProgress(variablesJa, initialProgress, { type: 'resume', saved })
  const right = (id: string) =>
    variablesJa.steps[at(id)]?.choices?.findIndex((choice) => choice.correct) ?? -1

  it('returns to the step and answers that were saved', () => {
    const saved = { index: at('run2'), picks: { predict: [0, right('predict')] } }
    expect(resume(saved)).toEqual(saved)
    expect(viewProgress(variablesJa, resume(saved)).step.id).toBe('run2')
  })

  it('stops at the first question that was never answered', () => {
    expect(resume({ index: at('done'), picks: {} }).index).toBe(at('predict'))
  })

  it('drops choices that do not exist and answers after the right one', () => {
    const progress = resume({
      index: at('run2'),
      picks: { predict: [7, 'x', right('predict'), 0] },
    })
    expect(progress.picks).toEqual({ predict: [right('predict')] })
    expect(progress.index).toBe(at('run2'))
  })

  it.each([undefined, null, 'x', { index: 'two' }, { picks: {} }])(
    'starts over when the saved value is %j',
    (saved) => {
      expect(resume(saved)).toEqual(initialProgress)
    },
  )

  it('stores nothing at the very start', () => {
    expect(savedProgress(initialProgress)).toBeUndefined()
  })
})
