import * as v from 'valibot'

export const basic = ['鍵', '財布', '本'] as const
export const items = [...basic, 'ハンカチ'] as const
export type Item = (typeof items)[number]
export const options = ['毎日', '今日だけ'] as const
export type When = (typeof options)[number]
export const settings: Record<(typeof basic)[number], When> = {
  鍵: '毎日',
  財布: '毎日',
  本: '今日だけ',
}
export const predictions = ['出る', '出ない', 'まだ分からない'] as const
export type Prediction = (typeof predictions)[number]
const plan = v.picklist(['daily', 'exceptBook', 'pair', 'all'])
export type Plan = v.InferOutput<typeof plan>
export const rules: Record<Plan, string> = {
  daily: '「毎日」の品だけを出す',
  exceptBook: '本以外の品を出す',
  pair: '鍵と財布だけを出す',
  all: 'すべての品を出す',
}
const source = v.picklist(['sample', 'ai'])
const guess = v.picklist([...predictions, '再試行'])
export const attempt = v.strictObject({
  plan,
  source,
  first: v.picklist(options),
  guesses: v.pipe(
    v.unknown(),
    // 中身がすべて省略できる strictObject は、空の配列も受け入れてしまう
    v.check((value) => !Array.isArray(value)),
    v.strictObject({ 毎日: v.optional(guess), 今日だけ: v.optional(guess) }),
  ),
})
export type Attempt = v.InferOutput<typeof attempt>

export function tomorrow(rule: Plan, when?: When): Item[] {
  const condition = { ...settings, ハンカチ: when }
  const list = when ? items : basic
  return list.filter((item) => {
    switch (rule) {
      case 'daily':
        return condition[item] === '毎日'
      case 'exceptBook':
        return item !== '本'
      case 'pair':
        return item === '鍵' || item === '財布'
      case 'all':
        return true
      default:
        return rule satisfies never
    }
  })
}

export function observe(rule: Plan, when: When) {
  const actual = tomorrow(rule, when)
  const wanted: Item[] = when === '毎日' ? ['鍵', '財布', 'ハンカチ'] : ['鍵', '財布']
  const mismatch = items.filter((item) => actual.includes(item) !== wanted.includes(item))
  return { actual, wanted, mismatch, shown: actual.includes('ハンカチ') }
}

export function ready(run: Attempt) {
  return options.every((when) => run.guesses[when] && !observe(run.plan, when).mismatch.length)
}

export function begin(rule: Plan, from: Attempt['source']): Attempt {
  return { plan: rule, source: from, first: '毎日', guesses: {} }
}
export const other = (when: When): When => (when === '毎日' ? '今日だけ' : '毎日')
