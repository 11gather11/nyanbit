export type Item = { readonly id: number; readonly name: string; readonly marked: boolean }

export type Notebook = {
  readonly title: string
  readonly stamp: string
  readonly items: readonly Item[]
  readonly hideMarked: boolean
  readonly finish?: string
}

export type Change =
  | { readonly type: 'toggle'; readonly id: number }
  | { readonly type: 'rename'; readonly id: number; readonly name: string }
  | { readonly type: 'add'; readonly name: string }
  | { readonly type: 'remove'; readonly id: number }
  | { readonly type: 'title'; readonly title: string }
  | { readonly type: 'stamp'; readonly stamp: string }
  | { readonly type: 'rule'; readonly hideMarked: boolean }
  | { readonly type: 'finish'; readonly text: string | null }
  | { readonly type: 'clearMarks' }

export const limits = { title: 32, name: 24, stamp: 12, items: 24, finish: 32 } as const

const maxId = 1_000_000

const notSingleLine = /[\p{Cc}\u2028\u2029]/u

export function label(value: string, limit: number): string | undefined {
  const trimmed = value.trim()
  if (!trimmed || notSingleLine.test(trimmed) || [...trimmed].length > limit) return undefined
  return trimmed
}

function freeId(items: readonly Item[]): number {
  const used = new Set(items.map((item) => item.id))
  let id = 1
  while (used.has(id)) id++
  return id
}

export function change(book: Notebook, action: Change): Notebook {
  switch (action.type) {
    case 'toggle':
      return update(book, action.id, (item) => ({ ...item, marked: !item.marked }))
    case 'rename': {
      const name = label(action.name, limits.name)
      return name === undefined ? book : update(book, action.id, (item) => ({ ...item, name }))
    }
    case 'add': {
      const name = label(action.name, limits.name)
      if (name === undefined || book.items.length >= limits.items) return book
      return { ...book, items: [...book.items, { id: freeId(book.items), name, marked: false }] }
    }
    case 'remove': {
      const items = book.items.filter((item) => item.id !== action.id)
      return items.length === book.items.length ? book : { ...book, items }
    }
    case 'title': {
      const title = label(action.title, limits.title)
      return title === undefined ? book : { ...book, title }
    }
    case 'stamp': {
      const stamp = label(action.stamp, limits.stamp)
      return stamp === undefined ? book : { ...book, stamp }
    }
    case 'rule':
      return { ...book, hideMarked: action.hideMarked }
    case 'finish': {
      if (action.text === null) {
        const { finish: _removed, ...base } = book
        return base
      }
      const finish = label(action.text, limits.finish)
      return finish === undefined ? book : { ...book, finish }
    }
    case 'clearMarks':
      return { ...book, items: book.items.map((item) => ({ ...item, marked: false })) }
  }
}

function update(book: Notebook, id: number, edit: (item: Item) => Item): Notebook {
  if (!book.items.some((item) => item.id === id)) return book
  return { ...book, items: book.items.map((item) => (item.id === id ? edit(item) : item)) }
}

export function visibleItems(book: Notebook, showAll: boolean): readonly Item[] {
  if (showAll || !book.hideMarked) return book.items
  return book.items.filter((item) => !item.marked)
}

export function allMarked(marks: readonly boolean[]) {
  return marks.length > 0 && marks.every(Boolean)
}

export function serializeNotebook(book: Notebook): string {
  return JSON.stringify({ version: book.finish === undefined ? 1 : 2, book })
}

export function parseNotebook(raw: string | null): Notebook | undefined {
  if (raw === null) return undefined
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return undefined
  }
  const wrapper = record(value, ['version', 'book'])
  if (!wrapper || (wrapper.version !== 1 && wrapper.version !== 2)) return undefined
  const keys = ['title', 'stamp', 'items', 'hideMarked']
  if (wrapper.version === 2) keys.push('finish')
  const book = record(wrapper['book'], keys)
  if (!book) return undefined
  const { title, stamp, items, hideMarked, finish } = book
  if (!stored(title, limits.title) || !stored(stamp, limits.stamp)) return undefined
  if (typeof hideMarked !== 'boolean' || !Array.isArray(items)) return undefined
  if (items.length > limits.items) return undefined
  const parsed: Item[] = []
  for (const entry of items as unknown[]) {
    const item = record(entry, ['id', 'name', 'marked'])
    if (!item) return undefined
    const { id, name, marked } = item
    if (typeof id !== 'number' || !Number.isInteger(id) || id < 1 || id > maxId) return undefined
    if (parsed.some((p) => p.id === id)) return undefined
    if (!stored(name, limits.name) || typeof marked !== 'boolean') return undefined
    parsed.push({ id, name, marked })
  }
  const base = { title, stamp, items: parsed, hideMarked }
  if (wrapper.version === 1) return base
  return stored(finish, limits.finish) ? { ...base, finish } : undefined
}

function record(value: unknown, keys: readonly string[]): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined
  const own = Object.keys(value)
  if (own.length !== keys.length || !keys.every((key) => own.includes(key))) return undefined
  return value as Record<string, unknown>
}

function stored(value: unknown, limit: number): value is string {
  return typeof value === 'string' && label(value, limit) === value
}
