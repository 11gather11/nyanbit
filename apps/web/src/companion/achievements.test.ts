import { describe, expect, it } from 'vite-plus/test'

import { activities } from '../lesson/activities'
import { gainedBy, viewCompanion, type CatalogEntry, type Standing } from './achievements'

const catalog: readonly CatalogEntry[] = [
  { id: 'pet', code: 'none' },
  { id: 'order', code: 'none' },
  { id: 'read', code: 'read' },
  { id: 'line', code: 'write' },
  { id: 'twice', code: 'write' },
  { id: 'later', code: 'none' },
]
const standing = (cleared: readonly string[], more: Partial<Standing> = {}): Standing => ({
  cleared: new Set(cleared),
  owner: false,
  firstFix: false,
  ...more,
})
const earned = (s: Standing) =>
  viewCompanion(catalog, s)
    .achievements.filter((a) => a.earned)
    .map((a) => a.id)

describe('growing up', () => {
  it.each([
    [[], 'kitten', 2],
    [['pet'], 'kitten', 1],
    [['pet', 'order'], 'young', 3],
    [['pet', 'order', 'read', 'line'], 'young', 1],
    [['pet', 'order', 'read', 'line', 'twice'], 'adult', undefined],
  ] as const)('after clearing %j it is a %s', (cleared, growth, toNext) => {
    const view = viewCompanion(catalog, standing(cleared))
    expect(view.growth).toBe(growth)
    expect(view.toNextGrowth).toBe(toNext)
  })

  it('counts only activities the catalog lists, each once', () => {
    expect(viewCompanion(catalog, standing(['pet', 'gone', 'gone2'])).count).toBe(1)
  })

  it('counts activities added to the catalog later without other changes', () => {
    const view = viewCompanion([...catalog, { id: 'loops', code: 'write' }], standing(['loops']))
    expect(view.count).toBe(1)
    expect(view.unlocked.has('beret')).toBe(true)
  })

  it('works with the real catalog', () => {
    const ids = activities.map((activity) => activity.id)
    expect(viewCompanion(activities, standing(ids)).growth).toBe(
      ids.length >= 5 ? 'adult' : 'young',
    )
  })
})

describe('achievements and what they unlock', () => {
  it('does not award code reading for playing through a game without opening the code', () => {
    const game = viewCompanion(activities, standing(['cat-game']))
    expect(game.unlocked.has('glasses')).toBe(false)
  })

  it('derives everything from what was already cleared', () => {
    const s = standing(['pet', 'read', 'line'], { owner: true })
    expect(earned(s)).toEqual(['owner', 'firstClear', 'growing', 'codeReader', 'codeWriter'])
    expect([...viewCompanion(catalog, s).unlocked].sort()).toEqual(
      ['beret', 'bow', 'flower', 'glasses', 'scarf'].sort(),
    )
  })

  it('starts with only the bow, and names the next goal', () => {
    const view = viewCompanion(catalog, standing([]))
    expect([...view.unlocked]).toEqual(['bow'])
    expect(view.next?.id).toBe('owner')
    expect(viewCompanion(catalog, standing([], { owner: true })).next).toMatchObject({
      id: 'firstClear',
      reward: 'flower',
    })
  })

  it('needs a real fix for the bug-fix pin', () => {
    expect(viewCompanion(catalog, standing(['line'])).unlocked.has('star')).toBe(false)
    expect(viewCompanion(catalog, standing([], { firstFix: true })).unlocked.has('star')).toBe(true)
  })

  it('reports what one clear added, and nothing for an activity already counted', () => {
    const s = standing(['pet', 'line'])
    expect(gainedBy(catalog, s, 'line').map((a) => a.id)).toEqual(['growing', 'codeWriter'])
    expect(gainedBy(catalog, standing(['pet', 'order', 'later']), 'later')).toEqual([])
  })

  it('has every achievement once all is done', () => {
    const all = standing(
      catalog.map((a) => a.id),
      { owner: true, firstFix: true },
    )
    expect(viewCompanion(catalog, all).next).toBeUndefined()
  })
})
