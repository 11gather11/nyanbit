import { describe, expect, it } from 'vite-plus/test'

import { lessons } from './catalog'
import { variablesEn } from './variables.en'
import { variablesJa } from './variables.ja'

describe.each(lessons.map((lesson) => [`${lesson.locale}/${lesson.slug}`, lesson] as const))(
  '%s',
  (_, lesson) => {
    it('only runs lines its program has', () => {
      for (const step of lesson.steps) {
        const program = lesson.programs[step.program]
        expect(program, step.id).toBeDefined()
        expect(step.run, step.id).toBeLessThanOrEqual(program?.lines.length ?? 0)
      }
    })

    it('has exactly one right answer per question', () => {
      for (const step of lesson.steps.filter((s) => s.choices)) {
        expect(
          step.choices?.filter((c) => c.correct),
          step.id,
        ).toHaveLength(1)
      }
    })

    it('uses unique step ids', () => {
      const ids = lesson.steps.map((s) => s.id)
      expect(new Set(ids).size).toBe(ids.length)
    })
  },
)

describe('translations', () => {
  it('keep the same steps, programs and answers in every language', () => {
    const shape = (lesson: typeof variablesJa) =>
      lesson.steps.map((step) => ({
        id: step.id,
        program: step.program,
        run: step.run,
        choices: step.choices?.map((choice) => choice.correct),
      }))
    expect(shape(variablesEn)).toEqual(shape(variablesJa))
    expect(variablesEn.asks.map((a) => a.id)).toEqual(variablesJa.asks.map((a) => a.id))
  })
})
