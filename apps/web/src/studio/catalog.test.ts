import { describe, expect, it } from 'vite-plus/test'

import { activities } from '../lesson/activities'
import { markdownPages } from '../lesson/markdown'
import { locales } from '../lesson/types'
import { parseRoute, routeHead, staticPages } from '../routes'
import { stations, stationFor, studioPath } from './catalog'

describe('the studio and the cat course', () => {
  it('gives every practice activity a way back to a project', () => {
    for (const { id } of activities) {
      const matches = stations.filter((s) => s.practice.some((key) => key === id))
      expect(matches, id).toHaveLength(1)
      expect(stationFor(id)).toBe(matches[0])
    }
  })

  it.each(locales)('can open every %s station directly, including the text version', (locale) => {
    const files = new Set(staticPages().map((page) => page.file))
    const docs = new Map(markdownPages().map((page) => [page.path, page.text]))
    const start = studioPath(locale)
    expect(files.has(start.slice(1) + 'index.html')).toBe(true)
    expect(parseRoute(start + 'typo/').kind).toBe('notFound')
    for (const station of stations) {
      const path = studioPath(locale, station.id)
      expect(files.has(path.slice(1) + 'index.html'), path).toBe(true)
      const route = parseRoute(path)
      expect(parseRoute(path + 'index.html')).toEqual(route)
      expect(routeHead(route)).toMatchObject({ lang: locale, description: station.request[locale] })
      const doc = docs.get(path.slice(0, -1) + '.md')?.()
      expect(doc).toContain(station.request[locale])
      expect(doc).toContain(locale === 'ja' ? '紙でも試せます' : 'Try it on paper')
      expect(doc).toContain('### A')
      expect(doc).toContain('### B')
      expect(doc).toContain(station.tryElsewhere[locale])
    }
  })
})
