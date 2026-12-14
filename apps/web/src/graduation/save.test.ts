import { describe, expect, it } from 'vite-plus/test'

import { defaultProject } from './model'
import { emptyShelf, parseShelf, withRevision, type Shelf } from './save'

const project = defaultProject('もち')
const stored = (shelf: Shelf) => JSON.stringify({ version: 1, ...shelf })

describe('saved versions', () => {
  it('numbers each save after the newest and keeps only the latest five', () => {
    let shelf = emptyShelf
    for (let at = 1; at <= 7; at++) shelf = withRevision(shelf, project, at)
    expect(shelf.revisions.map((r) => r.revision)).toEqual([7, 6, 5, 4, 3])
    expect(parseShelf(stored(shelf))).toEqual(shelf)
  })

  it('reads nothing from another format, broken JSON or a future version', () => {
    expect(parseShelf('{')).toEqual(emptyShelf)
    expect(parseShelf(JSON.stringify({ version: 2, revisions: [] }))).toEqual(emptyShelf)
    expect(parseShelf(JSON.stringify([1, 2]))).toEqual(emptyShelf)
  })

  it('skips a version it cannot read and keeps the rest', () => {
    const good = withRevision(emptyShelf, project, 10)
    const raw = JSON.stringify({
      version: 1,
      revisions: [
        {
          revision: 2,
          savedAt: 20,
          project: { ...project, game: { ...project.game, toy: 'laser' } },
        },
        ...good.revisions,
      ],
    })
    expect(parseShelf(raw)).toEqual(good)
  })
})
