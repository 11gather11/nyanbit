import type { Locale } from '../lesson/types'
import { label } from '../notebook/model'
import { readField, type ReadWith } from './demos'

export type Card = {
  readonly question: string
  readonly options: readonly string[]
  readonly reply: string
  readonly empty: string
}

export const cardLimits = {
  question: 64,
  option: 28,
  reply: 28,
  empty: 36,
  min: 2,
  max: 8,
} as const

export function starters(locale: Locale) {
  return locale === 'ja'
    ? {
        days: {
          question: '一緒に公園に行ける日は？',
          options: ['金曜の午後', '土曜の朝', '日曜の朝'],
          reply: '行ける日',
          empty: '予定はまだ分からない',
        },
        shop: {
          question: '帰りに買ってくるものは？',
          options: ['牛乳', '食パン', 'たまご'],
          reply: '買うもの',
          empty: '今日は買わなくて大丈夫',
        },
        help: {
          question: '文化祭で手伝えることは？',
          options: ['飾りつけ', '受付', '片づけ'],
          reply: '手伝えること',
          empty: 'あとで相談したい',
        },
        blank: { question: '', options: ['', ''], reply: '選んだもの', empty: 'まだ決めていない' },
      }
    : {
        days: {
          question: 'When can we meet at the park?',
          options: ['Friday afternoon', 'Saturday morning', 'Sunday morning'],
          reply: 'I can come on',
          empty: 'I don’t know my schedule yet',
        },
        shop: {
          question: 'What should I pick up on my way home?',
          options: ['Milk', 'Bread', 'Eggs'],
          reply: 'Shopping list',
          empty: 'Nothing today, thanks',
        },
        help: {
          question: 'What can you help with at the fair?',
          options: ['Decorating', 'Reception', 'Cleanup'],
          reply: 'I can help with',
          empty: 'Let’s talk later',
        },
        blank: { question: '', options: ['', ''], reply: 'My choices', empty: 'Still deciding' },
      }
}

export type Problem = 'question' | 'reply' | 'empty' | 'count' | 'option' | 'duplicate'

export function issue(card: Card): Problem | undefined {
  for (const key of ['question', 'reply', 'empty'] as const) {
    if (!label(card[key], cardLimits[key])) return key
  }
  if (card.options.length < cardLimits.min || card.options.length > cardLimits.max) return 'count'
  if (card.options.some((value) => !label(value, cardLimits.option))) return 'option'
  const names = card.options.map((s) => s.trim().normalize())
  if (new Set(names).size !== names.length) return 'duplicate'
  return undefined
}

export function cleanCard(card: Card): Card {
  return {
    question: card.question.trim(),
    options: card.options.map((s) => s.trim()),
    reply: card.reply.trim(),
    empty: card.empty.trim(),
  }
}

export function sameCard(a: Card, b: Card) {
  return (
    a.question === b.question &&
    a.reply === b.reply &&
    a.empty === b.empty &&
    a.options.length === b.options.length &&
    a.options.every((value, i) => value === b.options[i])
  )
}

export type FieldTest = {
  readonly method: ReadWith
  readonly checked: readonly number[]
  readonly received: readonly string[]
  readonly expected: readonly string[]
  readonly match: boolean
}

export function testCard(
  card: Card,
  method: ReadWith,
  checked: readonly number[],
  data?: FormData,
): FieldTest {
  const expected = card.options.filter((_, i) => checked.includes(i))
  if (!data) {
    data = new FormData()
    for (const option of expected) data.append('answer', option)
  }
  const result = readField(data, method, 'answer')
  const received = (Array.isArray(result) ? result : result === null ? [] : [result]).map(String)
  const match = received.length === expected.length && received.every((v, i) => v === expected[i])
  return { method, checked, received, expected, match }
}

export function sameTest(a: FieldTest, b: FieldTest) {
  return a.method === b.method && a.checked.join() === b.checked.join()
}

export const sizes = ['none', 'one', 'many'] as const
export type Size = (typeof sizes)[number]
export function sizeOf(checked: readonly number[]): Size {
  return checked.length === 0 ? 'none' : checked.length === 1 ? 'one' : 'many'
}

export function coverage(tests: readonly FieldTest[], method: ReadWith) {
  const current = tests.filter((t) => t.method === method)
  const verified = new Set(current.filter((t) => t.match).map((t) => sizeOf(t.checked)))
  return { verified, ready: sizes.every((s) => verified.has(s)) && current.every((t) => t.match) }
}

export function answer(card: Card, values: readonly string[], locale: Locale) {
  return values.length
    ? `${card.reply} · ${values.join(locale === 'ja' ? '、' : ', ')}`
    : card.empty
}

export const readLine = (method: ReadWith) => `const picks = form.${method}("answer")`

export function parseLine(line: string): ReadWith | undefined {
  const match =
    /^const\s+picks\s*=\s*form\s*\.\s*(getAll|get)\s*\(\s*(["'])answer\2\s*\)\s*;?$/u.exec(
      line.trim(),
    )
  return match?.[1] === 'getAll' ? 'getAll' : match?.[1] === 'get' ? 'get' : undefined
}
