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
  course,
  finalProject,
  findActivity,
  mapPath,
  nextAfter,
  recommended,
  skillIndex,
  units,
  type ActivityId,
} from './activities'
import { markdownPages } from './markdown'
import { troubles } from './troubles'
import { locales } from './types'

const done = (...ids: ActivityId[]) => new Set(ids)

describe('activity catalog', () => {
  it('walks every built activity once, in learning order', () => {
    expect(activities.map((activity) => activity.id)).toEqual([...activityIds])
    expect(new Set(activityIds).size).toBe(activityIds.length)
  })

  it('keeps the same activities in the same order, grouped into six units', () => {
    expect(units.map((unit) => unit.lessons.map((lesson) => lesson.id))).toEqual([
      ['first-steps', 'sequence', 'input-output'],
      ['state', 'save', 'variables', 'practice', 'playground'],
      ['data-types', 'conditions'],
      ['loop-count', 'loop-scope', 'loops', 'loop-notify'],
      ['functions', 'arrays', 'objects'],
      ['counterexample', 'debugging', 'cat-game'],
    ])
    expect(units.flatMap((unit) => unit.lessons)).toEqual(activities)
    expect(units.map((unit) => unit.number)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('ends at the final project every unit builds toward', () => {
    expect(activities.at(-1)).toBe(finalProject)
    for (const unit of units)
      for (const locale of locales) expect(unit.enables[locale]).not.toBe('')
  })

  it('lists each skill once, in the order a learner meets it, with every lesson that uses it', () => {
    expect(new Set(skillIndex.map((skill) => skill.id)).size).toBe(skillIndex.length)
    for (const lesson of activities) expect(lesson.skills.length, lesson.id).toBeGreaterThan(0)
    for (const skill of skillIndex)
      expect(skill.lessons).toEqual(activities.filter((a) => a.skills.includes(skill.id)))
    expect(skillIndex[0]?.lessons[0]).toBe(activities[0])
    expect(skillIndex.find((skill) => skill.id === 'loop')?.lessons.map((a) => a.id)).toEqual([
      'loop-count',
      'loop-scope',
      'loops',
      'loop-notify',
      'arrays',
    ])
  })

  it('points every trouble at lessons that exist', () => {
    expect(new Set(troubles.map((trouble) => trouble.id)).size).toBe(troubles.length)
    for (const trouble of troubles) {
      expect(trouble.lessons.length, trouble.id).toBeGreaterThan(0)
      for (const id of trouble.lessons) expect(activityIds, trouble.id).toContain(id)
    }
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

describe.each(locales)('course map without JavaScript in %s', (locale) => {
  const html = renderToString(createElement(App, { initialPath: mapPath(locale) }))
  const within = (start: string, end: string) => {
    const from = html.indexOf(start)
    expect(from, start).toBeGreaterThanOrEqual(0)
    return html.slice(from, html.indexOf(end, from))
  }
  const hrefs = (part: string) => [...part.matchAll(/href="([^"]*)"/g)].map((m) => m[1])

  it('opens only the first unit and offers one way to start', () => {
    const folds = [...html.matchAll(/<details class="unit"( open="")?>/g)]
    expect(folds.map((fold) => fold[1] !== undefined)).toEqual(units.map((_, i) => i === 0))
    expect(html.match(/map-cta/g)).toHaveLength(1)
    expect(html).toContain(`href="/${locale}/lessons/first-steps/" class="btn primary big map-cta"`)
  })

  it('folds the problem and skill finders, with real links to each lesson they name', () => {
    expect(html).toContain('<details class="finder" id="troubles">')
    expect(html).toContain('<details class="finder" id="skills">')
    expect(hrefs(within('<nav class="map-ways"', '</nav>'))).toEqual(['#troubles', '#skills'])
    expect(hrefs(within('id="troubles"', '</details>'))).toEqual(
      troubles.flatMap((t) => t.lessons.map((id) => activityPath(findActivity(id), locale))),
    )
    expect(hrefs(within('id="skills"', '</details>'))).toEqual(
      skillIndex.flatMap((skill) => skill.lessons.map((lesson) => activityPath(lesson, locale))),
    )
  })

  it('names the course goal and links to the final project', () => {
    expect(html).toContain(`>${course.title[locale]}</h1>`)
    expect(hrefs(within('<div class="map-goal"', '</div>'))).toEqual([
      activityPath(finalProject, locale),
    ])
  })
})
