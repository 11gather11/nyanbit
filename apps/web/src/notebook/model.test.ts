import { describe, expect, it } from 'vite-plus/test'

import {
  change,
  limits,
  parseNotebook,
  serializeNotebook,
  visibleItems,
  type Change,
  type Notebook,
} from './model'

const empty: Notebook = { title: 'かいもの', stamp: '🐾', items: [], hideMarked: false }

function apply(book: Notebook, ...actions: Change[]): Notebook {
  return actions.reduce(change, book)
}

const names = (items: readonly { readonly name: string }[]) => items.map((item) => item.name)

describe('notebook changes', () => {
  it('toggles only the item with that id when two share a name', () => {
    const book = apply(empty, { type: 'add', name: 'ミルク' }, { type: 'add', name: 'ミルク' })
    expect(book.items.map((item) => item.id)).toEqual([1, 2])
    const toggled = change(book, { type: 'toggle', id: 2 })
    expect(toggled.items.map((item) => item.marked)).toEqual([false, true])
    expect(book.items.map((item) => item.marked)).toEqual([false, false])
  })

  it('hides a marked item without losing it, while removing loses it', () => {
    const book = apply(
      empty,
      { type: 'add', name: 'えさ' },
      { type: 'add', name: 'すな' },
      { type: 'toggle', id: 1 },
      { type: 'rule', hideMarked: true },
    )
    expect(names(visibleItems(book, false))).toEqual(['すな'])
    expect(names(visibleItems(book, true))).toEqual(['えさ', 'すな'])
    expect(names(visibleItems(change(book, { type: 'rule', hideMarked: false }), false))).toEqual([
      'えさ',
      'すな',
    ])

    const removed = change(book, { type: 'remove', id: 1 })
    expect(names(visibleItems(removed, true))).toEqual(['すな'])
  })

  it('clears every mark so hidden items come back', () => {
    const book = apply(
      empty,
      { type: 'add', name: 'a' },
      { type: 'add', name: 'b' },
      { type: 'toggle', id: 1 },
      { type: 'toggle', id: 2 },
      { type: 'rule', hideMarked: true },
    )
    expect(visibleItems(book, false)).toEqual([])
    expect(names(visibleItems(change(book, { type: 'clearMarks' }), false))).toEqual(['a', 'b'])
  })

  it('reuses the first free id after a removal', () => {
    const book = apply(
      empty,
      { type: 'add', name: 'a' },
      { type: 'add', name: 'b' },
      { type: 'add', name: 'c' },
      { type: 'remove', id: 2 },
      { type: 'add', name: 'd' },
    )
    expect(book.items.map((item) => [item.id, item.name])).toEqual([
      [1, 'a'],
      [3, 'c'],
      [2, 'd'],
    ])
  })

  it('trims text and keeps punctuation and emoji', () => {
    const book = apply(
      empty,
      { type: 'add', name: '  ねこ缶！🐟  ' },
      { type: 'title', title: ' 今日のこと ' },
      { type: 'stamp', stamp: ' ✅ ' },
    )
    expect(book).toEqual({
      title: '今日のこと',
      stamp: '✅',
      items: [{ id: 1, name: 'ねこ缶！🐟', marked: false }],
      hideMarked: false,
    })
  })

  it('counts length in code points, so emoji fit up to the limit', () => {
    const fits = '🐱'.repeat(limits.stamp)
    expect(change(empty, { type: 'stamp', stamp: fits }).stamp).toBe(fits)
    expect(change(empty, { type: 'stamp', stamp: fits + '🐱' })).toBe(empty)
  })

  it('keeps the prior value for empty, too long, multi-line or unknown-id changes', () => {
    const book = change(empty, { type: 'add', name: 'えさ' })
    const rejected: Change[] = [
      { type: 'add', name: '   ' },
      { type: 'add', name: 'x'.repeat(limits.name + 1) },
      { type: 'add', name: 'a\nb' },
      { type: 'add', name: 'a\tb' },
      { type: 'add', name: 'a\u2028b' },
      { type: 'rename', id: 1, name: '' },
      { type: 'rename', id: 9, name: 'みず' },
      { type: 'toggle', id: 0 },
      { type: 'toggle', id: 1.5 },
      { type: 'remove', id: -1 },
      { type: 'title', title: 'x'.repeat(limits.title + 1) },
      { type: 'stamp', stamp: '' },
    ]
    for (const action of rejected) expect(change(book, action)).toBe(book)
  })

  it('refuses to add past the item limit and allows an empty list', () => {
    let book = empty
    for (let n = 0; n < limits.items; n++) book = change(book, { type: 'add', name: `${n}` })
    expect(book.items).toHaveLength(limits.items)
    expect(change(book, { type: 'add', name: 'もう一つ' })).toBe(book)

    for (const item of book.items) book = change(book, { type: 'remove', id: item.id })
    expect(book.items).toEqual([])
    expect(parseNotebook(serializeNotebook(book))).toEqual(book)
  })
})

describe('stored notebook', () => {
  const book = apply(
    empty,
    { type: 'add', name: '"quote" & <tag>' },
    { type: 'add', name: 'みず' },
    { type: 'toggle', id: 2 },
    { type: 'rule', hideMarked: true },
  )
  const wrap = (inner: unknown) => JSON.stringify({ version: 1, book: inner })

  it('reads back what it wrote', () => {
    expect(parseNotebook(serializeNotebook(book))).toEqual(book)
  })

  it('preserves old lists until a completion message is added and only accepts valid messages', () => {
    const legacy = parseNotebook(wrap(book))
    expect(legacy).toEqual(book)
    expect(serializeNotebook(book)).toBe(wrap(book))
    const withMessage = change(book, { type: 'finish', text: ' 朝の用意できた！ ' })
    expect(withMessage.finish).toBe('朝の用意できた！')
    expect(parseNotebook(serializeNotebook(withMessage))).toEqual(withMessage)
    expect(change(withMessage, { type: 'finish', text: null })).toEqual(book)
    expect(parseNotebook(wrap(withMessage))).toBeUndefined()
    for (const text of ['', ' ', 'x'.repeat(33), 'a\nb']) {
      expect(change(book, { type: 'finish', text })).toBe(book)
      expect(
        parseNotebook(JSON.stringify({ version: 2, book: { ...book, finish: text } })),
      ).toBeUndefined()
    }
  })

  it('reads nothing from missing, broken or foreign storage', () => {
    for (const raw of [
      null,
      '',
      '{',
      'null',
      '[]',
      JSON.stringify(book),
      JSON.stringify({ version: 2, book }),
      JSON.stringify({ version: 1, book, extra: true }),
    ]) {
      expect(parseNotebook(raw)).toBeUndefined()
    }
  })

  it('rejects a notebook any field of which an action could not have produced', () => {
    const item = { id: 1, name: 'えさ', marked: false }
    for (const inner of [
      { ...book, title: '' },
      { ...book, title: ' padded ' },
      { ...book, stamp: 'x'.repeat(limits.stamp + 1) },
      { ...book, hideMarked: 'yes' },
      { ...book, items: {} },
      { ...book, extra: 1 },
      { title: book.title, stamp: book.stamp, items: [] },
      { ...book, items: [{ ...item, id: 0 }] },
      { ...book, items: [{ ...item, id: 1_000_001 }] },
      { ...book, items: [{ ...item, id: '1' }] },
      { ...book, items: [item, { ...item, name: '別' }] },
      { ...book, items: [{ ...item, name: 'a\nb' }] },
      { ...book, items: [{ ...item, marked: 1 }] },
      { ...book, items: [{ ...item, note: 'x' }] },
      {
        ...book,
        items: Array.from({ length: limits.items + 1 }, (_, i) => ({ ...item, id: i + 1 })),
      },
    ]) {
      expect(parseNotebook(wrap(inner))).toBeUndefined()
    }
  })
})
