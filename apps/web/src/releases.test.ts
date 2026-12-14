import { createElement } from 'react'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vite-plus/test'

import { App } from './App'
import { lessonPath } from './lesson/catalog'
import { firstStepsEn } from './lesson/firstSteps.en'
import { variablesJa } from './lesson/variables.ja'
import { ReleaseEntry } from './pages/ChangelogPage'
import { parseReleases, releases } from './releases'
import data from './releases.json' with { type: 'json' }
import { parseRoute, routeHead, staticPages } from './routes'

const entry = (overrides: Record<string, unknown> = {}) => ({
  version: '0.2.0',
  date: '2027-01-05',
  changes: [{ ja: 'ねこが増えた', en: 'More cats', pr: 12 }],
  contributors: ['11gather11'],
  ...overrides,
})

const render = (path: string) => renderToString(createElement(App, { initialPath: path }))

describe('release notes', () => {
  it('ship a first release with notes in both languages', () => {
    const first = releases.at(-1)
    expect(first?.version).toBe('0.1.0')
    expect(first?.contributors).toEqual(['11gather11'])
    for (const change of first?.changes ?? []) {
      expect(change.text.ja).not.toBe('')
      expect(change.text.en).not.toBe('')
    }
  })

  it('accept the contract and thank each person once, whatever the case of their login', () => {
    const [release] = parseReleases([
      entry({ contributors: ['cat-lover', 'Cat-Lover', '11gather11'] }),
    ])
    expect(release?.contributors).toEqual(['cat-lover', '11gather11'])
    expect(release?.date).toEqual({ year: 2027, month: 1, day: 5 })
  })

  it.each([
    ['a version that is not x.y.z', entry({ version: '1.0.0/../../evil' })],
    ['a login that is not a GitHub login', entry({ contributors: ['<img src=x>'] })],
    ['a login with an email', entry({ contributors: ['cat@example.com'] })],
    ['a date that does not exist', entry({ date: '2027-02-30' })],
    ['a fractional pull request', entry({ changes: [{ ja: 'a', en: 'b', pr: 1.5 }] })],
    ['an empty note', entry({ changes: [{ ja: ' ', en: 'b', pr: null }] })],
    ['an extra field', entry({ html: '<b>hi</b>' })],
    ['a change with an extra field', entry({ changes: [{ ja: 'a', en: 'b', pr: null, x: 1 }] })],
    ['no contributors', entry({ contributors: [] })],
  ])('reject %s', (_, bad) => {
    expect(() => parseReleases([bad])).toThrow()
  })

  it('reject releases that are not newest first', () => {
    const older = entry({ version: '0.1.0', date: '2026-12-14' })
    expect(() => parseReleases([older, entry()])).toThrow(/newest first/)
    expect(() => parseReleases([entry(), older])).not.toThrow()
    expect(() => parseReleases([entry({ date: '2020-01-01' }), older])).toThrow(/dated before/)
  })

  it('render notes and logins as text, never as markup', () => {
    const [release] = parseReleases([
      entry({ changes: [{ ja: '<script>alert(1)</script> は `<` で比べる', en: 'x', pr: null }] }),
    ])
    if (!release) throw new Error('no release')
    const html = renderToString(
      createElement(ReleaseEntry, { release, locale: 'ja', latest: true }),
    )
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).toContain('href="https://github.com/11gather11"')
    expect(html).toContain('href="https://github.com/11gather11/nyanbit/releases/tag/v0.2.0"')
    expect(html).not.toContain('/pull/')
  })

  it('link a pull request when a change names one', () => {
    const [release] = parseReleases([entry()])
    if (!release) throw new Error('no release')
    const html = renderToString(
      createElement(ReleaseEntry, { release, locale: 'en', latest: false }),
    )
    expect(html).toContain('href="https://github.com/11gather11/nyanbit/pull/12"')
    expect(html).toContain('aria-label="Pull request #12"')
  })
})

describe('the changelog pages', () => {
  it.each([
    ['ja', '/ja/changelog/', '更新履歴 | Nyanbit', '2026年12月14日'],
    ['en', '/en/changelog/', 'What’s new | Nyanbit', 'December 14, 2026'],
  ] as const)('prerender %s at %s', (locale, path, title, date) => {
    expect(staticPages().map((page) => page.file)).toContain(`${path.slice(1)}index.html`)
    const route = parseRoute(path)
    expect(route).toEqual({ kind: 'changelog', locale })
    expect(parseRoute(`${path}index.html`)).toEqual(route)
    expect(routeHead(route)).toMatchObject({ title, lang: locale })

    const html = render(path)
    expect(html).toContain('<h2 id="v0.1.0">v0.1.0</h2>')
    expect(html).toContain(`<time dateTime="2026-12-14">${date}</time>`)
    for (const change of releases[0]?.changes ?? [])
      expect(html).toContain(renderToStaticMarkup(change.text[locale]))
    expect(html).toContain(`href="/${locale === 'ja' ? 'en' : 'ja'}/changelog/"`)
    expect(html).not.toMatch(/<img|@[\w.-]+\.[a-z]{2,}/)
  })

  it('leave other paths under changelog unmatched', () => {
    expect(parseRoute('/fr/changelog/').kind).toBe('notFound')
    expect(parseRoute('/ja/changelog/v0.1.0/').kind).toBe('notFound')
  })
})

describe('the shared footer', () => {
  it.each([
    ['home', '/', 'ja'],
    ['courses', '/ja/map/', 'ja'],
    ['a lesson', lessonPath(variablesJa), 'ja'],
    ['an English lesson', lessonPath(firstStepsEn), 'en'],
    ['the changelog', '/en/changelog/', 'en'],
  ] as const)('on %s names the latest version and links to its changelog', (_, path, locale) => {
    const html = render(path)
    const footer = html.slice(html.lastIndexOf('<footer class="site-foot"'))
    expect(footer).toContain(`href="/${locale}/changelog/"`)
    expect(footer).toContain(`v${data[0]?.version}`)
    expect(footer).toContain('href="https://github.com/11gather11/nyanbit"')
    expect(footer).toContain('href="https://creativecommons.org/licenses/by/4.0/"')
    expect(footer).toMatch(/MIT/)
    expect(html.match(/<footer class="site-foot"/g)).toHaveLength(1)
  })
})
