import { expect, it } from 'vite-plus/test'

import { change, limits } from './model'
import { listHtml, readListFile } from './portable'
import { notebook } from './starters'

it('keeps every accepted item as text and reads back the exact list', () => {
  const list = notebook(
    '</template><h2>ねこ</h2>',
    '<b>袋</b>',
    Array<string>(limits.items).fill('🌳'.repeat(limits.name)),
  )
  const book = change(list, { type: 'toggle', id: 2 })
  const file = listHtml(book, 'ja')
  expect(file).toContain('Permission is hereby granted')
  expect(file).not.toContain('<h2>')
  expect(file).not.toContain('<script')
  expect(new Blob([file]).size).toBeLessThan(64 * 1024)
  expect(readListFile(file)).toEqual(book)
})

it('ignores incomplete files and unrelated documents', () => {
  expect(readListFile('<template id="nyanbit-checklist">{"version":1}')).toBeUndefined()
  expect(readListFile('<html lang="en">List</html>')).toBeUndefined()
})

it('keeps an empty starter distinct from a finished list', () => {
  const file = listHtml(notebook('My list', 'Done', []), 'en')
  expect(file).toContain('Your list is empty.')
  expect(file).not.toContain('Nothing left to check.')
  expect(file).not.toContain('type="reset"')
  expect(file).not.toContain('type="checkbox"')
  expect(readListFile(file)?.items).toEqual([])
})
it('carries a completion message as plain text and omits it from the empty view', () => {
  const list = change(notebook('Garden', 'Watered', ['Mint']), {
    type: 'finish',
    text: '</template><b>All done!</b>',
  })
  const file = listHtml(list, 'en')
  expect(file).toContain('&lt;b&gt;All done!&lt;/b&gt;')
  expect(file).not.toContain('<b>All done!</b>')
  expect(readListFile(file)).toEqual(list)
  const empty = listHtml(change(list, { type: 'remove', id: 1 }), 'en')
  expect(empty).not.toContain('&lt;b&gt;All done!&lt;/b&gt;')
})
