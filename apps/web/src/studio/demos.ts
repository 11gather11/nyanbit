import { allMarked } from '../notebook/model'

export type PrintOrder = 'print-first' | 'write-first'

export function printSlip(order: PrintOrder, before: string, label: string) {
  let stamp = before
  let paper = ''
  const steps = order === 'print-first' ? ['print', 'write'] : ['write', 'print']
  const trace = steps.map((step) => {
    if (step === 'print') paper = stamp
    else stamp = label
    return { step, stamp, paper }
  })
  return { paper, trace }
}

export type DisplayRule = 'unchecked' | 'both' | 'either'
export type View = { readonly marked: boolean; readonly all: boolean }
export const views: readonly View[] = [
  { marked: false, all: false },
  { marked: true, all: false },
  { marked: false, all: true },
  { marked: true, all: true },
]

export function showPot(rule: DisplayRule, { marked, all }: View) {
  switch (rule) {
    case 'unchecked':
      return !marked
    case 'both':
      return all && !marked
    case 'either':
      return all || !marked
  }
}

const copies = [
  { id: 17, title: 'Moon', color: 'coral' },
  { id: 42, title: 'Moon', color: 'blue' },
] as const

export type MatchBy = 'title' | 'position' | 'id'

export function lend(by: MatchBy, reverse: boolean) {
  const shelf = reverse ? [...copies].reverse() : copies
  const selected = copies[1]
  return shelf.map((book, i) => {
    const marked =
      by === 'title'
        ? book.title === selected.title
        : by === 'position'
          ? i === 1
          : book.id === selected.id
    return { ...book, marked }
  })
}

export type BellAt = 'before' | 'inside' | 'after'
export const mail = { one: ['Mochi'], pair: ['Mochi', 'Kinako'], empty: [] } as const
export type Delivery = keyof typeof mail
export type Sound = 'bell' | (typeof mail)[Delivery][number]

export function readMail(bell: BellAt, letters: Delivery) {
  const events: Sound[] = []
  if (bell === 'before') events.push('bell')
  for (const name of mail[letters]) {
    events.push(name)
    if (bell === 'inside') events.push('bell')
  }
  if (bell === 'after') events.push('bell')
  return events
}

export const checklists = {
  some: [true, false],
  all: [true, true],
  none: [false, false],
  empty: [],
} as const
export type Sample = keyof typeof checklists
export type Suggestion = 'plain' | 'guarded'

export function checkProposal(method: Suggestion, sample: Sample) {
  const marks = checklists[sample]
  return method === 'plain' ? marks.every(Boolean) : allMarked(marks)
}

export type SearchIn = 'text' | 'list'
export function search(where: SearchIn, product: string, query: string) {
  return where === 'text' ? product.includes(query) : [product].includes(query)
}

export type ReadWith = 'get' | 'getAll'
export function readField(data: FormData, method: ReadWith, name: 'day' | 'answer') {
  return method === 'get' ? data.get(name) : data.getAll(name)
}
