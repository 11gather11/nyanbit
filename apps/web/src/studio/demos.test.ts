import { describe, expect, it } from 'vite-plus/test'

import {
  checkProposal,
  lend,
  printSlip,
  readField,
  readMail,
  search,
  showPot,
  views,
} from './demos'

describe('testing a change against an example that once worked', () => {
  it('keeps the printed word after a later change', () => {
    expect(printSlip('print-first', 'まだ', '完成')).toEqual({
      paper: 'まだ',
      trace: [
        { step: 'print', stamp: 'まだ', paper: 'まだ' },
        { step: 'write', stamp: '完成', paper: 'まだ' },
      ],
    })
    expect(printSlip('write-first', 'まだ', 'お渡し済み').paper).toBe('お渡し済み')
  })

  it('reveals a watered pot only in All and never hides a waiting one', () => {
    expect(views.map((v) => showPot('unchecked', v))).toEqual([true, false, true, false])
    expect(views.map((v) => showPot('either', v))).toEqual([true, false, true, true])
    expect(views.map((v) => showPot('both', v))).toEqual([false, false, true, false])
  })

  it('preserves the exact same loan after reordering copies of one title', () => {
    const checked = (books: ReturnType<typeof lend>) =>
      books.filter((b) => b.marked).map((b) => b.id)
    expect(checked(lend('title', false))).toEqual([17, 42])
    expect(checked(lend('position', false))).toEqual([42])
    expect(checked(lend('position', true))).toEqual([17])
    expect(checked(lend('id', false))).toEqual([42])
    expect(checked(lend('id', true))).toEqual([42])
  })

  it('can disprove both a missing bell and an extra bell', () => {
    expect(readMail('inside', 'one')).toEqual(readMail('after', 'one'))
    expect(readMail('inside', 'pair')).toEqual(['Mochi', 'bell', 'Kinako', 'bell'])
    expect(readMail('inside', 'empty')).toEqual([])
    expect(readMail('after', 'pair')).toEqual(['Mochi', 'Kinako', 'bell'])
    expect(readMail('after', 'empty')).toEqual(['bell'])
    expect(readMail('before', 'one')).toEqual(['bell', 'Mochi'])
  })

  it('checks both AI suggestions on an empty list as well as real lists', () => {
    expect(checkProposal('plain', 'empty')).toBe(true)
    expect(checkProposal('guarded', 'empty')).toBe(false)
    for (const proposal of ['plain', 'guarded'] as const) {
      expect(checkProposal(proposal, 'some')).toBe(false)
      expect(checkProposal(proposal, 'none')).toBe(false)
      expect(checkProposal(proposal, 'all')).toBe(true)
    }
  })

  it('distinguishes part of the product name from the whole name', () => {
    expect(search('list', '食パン', 'パン')).toBe(false)
    expect(search('text', '食パン', 'パン')).toBe(true)
    for (const tool of ['list', 'text'] as const) {
      expect(search(tool, '食パン', '食パン')).toBe(true)
      expect(search(tool, '食パン', 'おにぎり')).toBe(false)
    }
  })

  it('distinguishes a missing field from two entries under one name', () => {
    const form = new FormData()
    expect(readField(form, 'get', 'day')).toBeNull()
    expect(readField(form, 'getAll', 'day')).toEqual([])
    form.append('day', 'Sat')
    form.append('day', 'Sun')
    expect(readField(form, 'get', 'day')).toBe('Sat')
    expect(readField(form, 'getAll', 'day')).toEqual(['Sat', 'Sun'])
  })
})
