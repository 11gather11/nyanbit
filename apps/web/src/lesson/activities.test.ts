import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'

import { App } from '../App'
import { parseRoute, staticPages } from '../routes'
import {
  activities,
  activityIds,
  activityPath,
  clearedCount,
  courses,
  mapPath,
  nextAfter,
  recommended,
  type ActivityId,
} from './activities'
import { markdownPages } from './markdown'
import { locales } from './types'

const done = (...ids: ActivityId[]) => new Set(ids)

describe('activity catalog', () => {
  it('walks every built activity once, in learning order', () => {
    expect(activities.map((activity) => activity.id)).toEqual([...activityIds])
    expect(new Set(activityIds).size).toBe(activityIds.length)
  })

  it('offers each lesson once in learning order, with no empty courses', () => {
    expect(courses.flatMap((course) => course.lessons)).toEqual(activities)
    for (const course of courses) expect(course.lessons.length).toBeGreaterThan(0)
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

  it.each(locales)('ships a static page and readable Markdown for every lesson in %s', (locale) => {
    const files = new Set(staticPages().map((page) => page.file))
    const documents = new Map(markdownPages().map((page) => [page.path, page.text]))
    for (const lesson of activities) {
      const path = activityPath(lesson, locale).split('#')[0] ?? ''
      expect(files.has(path.slice(1) + 'index.html'), path).toBe(true)
      expect(documents.get(path.slice(0, -1) + '.md')?.(), path).toMatch(/^# .+/m)
    }
  })

  it('recommends the first activity not cleared, and nothing once all are cleared', () => {
    expect(recommended(done())?.id).toBe('first-steps')
    expect(recommended(done('first-steps', 'variables'))?.id).toBe('sequence')
    expect(recommended(done(...activityIds))).toBeUndefined()
  })

  it('sends a learner onward along the path, back to a skipped one only at the end', () => {
    expect(nextAfter('first-steps', done('first-steps'))?.id).toBe('sequence')
    expect(nextAfter('sequence', done('sequence', 'variables'))?.id).toBe('input-output')
    expect(nextAfter('practice', done('first-steps', 'variables', 'practice'))?.id).toBe(
      'playground',
    )
    expect(
      nextAfter('playground', done(...activityIds.filter((id) => id !== 'sequence')))?.id,
    ).toBe('sequence')
    expect(nextAfter('practice', done(...activityIds))).toBeUndefined()
  })

  it('counts only built activities, never planned ones', () => {
    expect(clearedCount(done(...activityIds))).toBe(activities.length)
    expect(clearedCount(done('practice', 'practice'))).toBe(1)
  })
})
