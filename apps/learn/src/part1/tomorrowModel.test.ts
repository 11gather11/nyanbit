import { safeParse } from 'valibot'
import { expect, it } from 'vite-plus/test'

import { attempt, begin, observe, ready, tomorrow } from './tomorrowModel'
it.each([
  ['daily', true, false],
  ['pair', false, false],
  ['exceptBook', true, true],
  ['all', true, true],
] as const)('tests %s independently for both settings', (plan, every, once) => {
  const run = begin(plan, 'sample')
  expect(ready(run)).toBe(false)
  expect(observe(plan, '毎日').shown).toBe(every)
  expect(observe(plan, '今日だけ').shown).toBe(once)
  expect(tomorrow(plan)).toEqual(plan === 'all' ? ['鍵', '財布', '本'] : ['鍵', '財布'])
  run.guesses.毎日 = '出ない'
  expect(ready(run)).toBe(false)
  run.guesses.今日だけ = '出る'
  expect(ready(run)).toBe(plan === 'daily')
})
it('compares the entire request even when the prediction for one item holds', () => {
  expect(observe('all', '毎日').mismatch).toEqual(['本'])
  expect(observe('all', '今日だけ').mismatch).toEqual(['本', 'ハンカチ'])
  expect(observe('pair', '毎日').mismatch).toEqual(['ハンカチ'])
  expect(observe('exceptBook', '今日だけ').mismatch).toEqual(['ハンカチ'])
  expect(observe('daily', '毎日').actual).toEqual(['鍵', '財布', 'ハンカチ'])
  expect(observe('daily', '今日だけ').actual).toEqual(['鍵', '財布'])
})
it('reads a saved experiment only when its predictions are a plain set of answers', () => {
  const saved = { plan: 'daily', source: 'sample', first: '毎日' }
  expect(safeParse(attempt, { ...saved, guesses: {} }).success).toBe(true)
  expect(safeParse(attempt, { ...saved, guesses: [] }).success).toBe(false)
  expect(safeParse(attempt, { ...saved, guesses: { 明日: '出る' } }).success).toBe(false)
})
