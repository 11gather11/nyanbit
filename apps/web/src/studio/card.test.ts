import { describe, expect, it } from 'vite-plus/test'

import { maxPortableBytes } from '../lib/portable'
import {
  answer,
  cardLimits,
  coverage,
  issue,
  parseLine,
  readLine,
  starters,
  testCard,
} from './card'
import { cardHtml, readCardFile } from './cardFile'
import { revision, type Review } from './revision'

const card = starters('ja').shop

describe('making a card', () => {
  it('includes a working short case, the lost second answer and an empty answer', () => {
    const before = [[], [0], [1, 0]].map((ids) => testCard(card, 'get', ids))
    expect(before.map((t) => t.match)).toEqual([true, true, false])
    expect(coverage(before, 'get').ready).toBe(false)
    expect(coverage(before, 'getAll').ready).toBe(false)
    const fixed = before.map((t) => testCard(card, 'getAll', t.checked))
    expect(coverage(fixed.slice(1), 'getAll').ready).toBe(false)
    expect(coverage([...before, ...fixed], 'getAll').ready).toBe(true)
    expect(fixed.map((t) => answer(card, t.received, 'ja'))).toEqual([
      '今日は買わなくて大丈夫',
      '買うもの · 牛乳',
      '買うもの · 牛乳、食パン',
    ])
  })
  it('compares against the actual checks, even when a field has the wrong name', () => {
    const data = new FormData()
    data.append('wrong', '牛乳')
    expect(testCard(card, 'getAll', [0], data).match).toBe(false)
  })
  it('accepts exactly the supported lines without evaluating other code', () => {
    for (const method of ['get', 'getAll'] as const)
      expect(parseLine(readLine(method))).toBe(method)
    expect(parseLine(" const picks=form.getAll('answer'); ")).toBe('getAll')
    for (const line of [
      'form.getAll("day")',
      'const picks = form.get("answer"); alert(1)',
      'const picks = form.getAll(“answer”)',
      'const picks = form.getAll("answer\')',
    ]) {
      expect(parseLine(line)).toBeUndefined()
    }
  })
  it('catches missing and ambiguous choices before trying an answer', () => {
    expect(issue({ ...card, options: [' a', 'a '] })).toBe('duplicate')
    expect(issue({ ...card, options: ['あ', ' '] })).toBe('option')
    expect(issue({ ...card, options: ['あ'] })).toBe('count')
    expect(issue({ ...card, empty: '\n' })).toBe('empty')
  })
})

describe('portable choice card', () => {
  it('round trips a large card with special characters as data', () => {
    const large = {
      question: '</template><script>alert(1)</script>',
      options: Array.from(
        { length: cardLimits.max },
        (_, i) => '🌳'.repeat(cardLimits.option - 1) + i,
      ),
      reply: '<b>🍎 and "milk"</b>',
      empty: 'None & undecided',
    }
    const html = cardHtml(large, 'en')
    expect(html).toContain('Permission is hereby granted')
    expect(html).toContain('CC BY 4.0')
    expect(html).not.toContain('<script')
    expect(html).not.toContain('<b>🍎')
    expect(html).toContain("default-src 'none'")
    expect(html).toContain('None &amp; undecided')
    expect(new Blob([html]).size).toBeLessThan(maxPortableBytes)
    expect(readCardFile(html)).toEqual(large)
  })
  it('accepts no unknown fields, imports no earlier responses or malformed documents', () => {
    const wrap = (fields: object) =>
      `<template id="nyanbit-choice-card">${JSON.stringify({ version: 1, ...card, ...fields })}</template>`
    for (const raw of [
      '',
      '{}',
      '<template id="nyanbit-choice-card">',
      '<template id="nyanbit-choice-card">{</template>',
      wrap({ picked: [0] }),
      wrap({ version: 2 }),
      wrap({ reply: '   hi' }),
      wrap({ empty: 3 }),
      wrap({ options: ['a', 'a'] }),
      wrap({ options: ['a', 42] }),
    ]) {
      expect(readCardFile(raw)).toBeUndefined()
    }
    expect(readCardFile(wrap({}))).toEqual(card)
  })
})

describe('improving a card', () => {
  const review: Review = {
    before: card,
    trial: testCard(card, 'getAll', [2, 0]),
    person: 'self',
    spot: 2,
    value: 'たまご6個',
    stage: 'changing',
  }
  it('shows the result of the same picks even if the label is edited', () => {
    const next = revision(review)
    if (!next.ok) throw new Error('Expected a valid revision')
    expect(next.result.received).toEqual(['牛乳', 'たまご6個'])
    expect(review.trial.received).toEqual(['牛乳', 'たまご'])
    expect(card.options[2]).toBe('たまご')
  })
  it('does not count a padded, identical or duplicate label as an improvement', () => {
    expect(revision({ ...review, value: ' たまご ' })).toEqual({ ok: false, reason: 'unchanged' })
    expect(revision({ ...review, value: '牛乳' })).toEqual({ ok: false, reason: 'duplicate' })
  })
})
