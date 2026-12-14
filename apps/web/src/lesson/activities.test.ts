import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'

import { App } from '../App'
import { parseRoute } from '../routes'
import {
  activities,
  activityIds,
  activityPath,
  areas,
  clearedCount,
  mapPath,
  nextAfter,
  recommended,
  type ActivityId,
} from './activities'
import { locales } from './types'

const done = (...ids: ActivityId[]) => new Set(ids)

describe('activity catalog', () => {
  it('walks every built activity once, in the order of the curriculum areas', () => {
    expect(activities.map((activity) => activity.id)).toEqual([...activityIds])
    expect(areas.map((area) => area.number)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  })

  it.each(locales)('links every activity and the map to a page that exists in %s', (locale) => {
    for (const path of [mapPath(locale), ...activities.map((a) => activityPath(a, locale))]) {
      const [pathname, hash] = path.split('#')
      expect(parseRoute(pathname ?? '').kind, path).not.toBe('notFound')
      if (hash) {
        const html = renderToString(createElement(App, { initialPath: pathname ?? '' }))
        expect(html, path).toContain(`id="${hash}"`)
      }
    }
  })

  it('recommends the first activity not cleared, and nothing once all are cleared', () => {
    expect(recommended(done())?.id).toBe('first-steps')
    expect(recommended(done('first-steps', 'variables'))?.id).toBe('sequence')
    expect(recommended(done(...activityIds))).toBeUndefined()
  })

  it('sends a learner onward along the path, back to a skipped one only at the end', () => {
    expect(nextAfter('first-steps', done('first-steps'))?.id).toBe('sequence')
    expect(nextAfter('sequence', done('sequence', 'variables'))?.id).toBe('practice')
    expect(nextAfter('practice', done('first-steps', 'variables', 'practice'))?.id).toBe(
      'playground',
    )
    expect(
      nextAfter('playground', done('first-steps', 'variables', 'practice', 'playground'))?.id,
    ).toBe('sequence')
    expect(nextAfter('practice', done(...activityIds))).toBeUndefined()
  })

  it('counts only built activities, never planned ones', () => {
    expect(clearedCount(done(...activityIds))).toBe(activities.length)
    expect(areas.flatMap((area) => area.planned).length).toBeGreaterThan(0)
  })
})
