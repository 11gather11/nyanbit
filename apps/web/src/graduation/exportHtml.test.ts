import { createHash } from 'node:crypto'

import { describe, expect, it } from 'vite-plus/test'

import { exportHtml, readExport } from './exportHtml'
import { defaultProject, parseCatName, type Project } from './model'
import { graduationEn } from './text.en'
import { graduationJa } from './text.ja'

const hostile = '</script><img src=x onerror=alert(1)>'

function project(): Project {
  const base = defaultProject('もち')
  return {
    game: { ...base.game, name: parseCatName('<b>"x"</b>') ?? base.game.name },
    playtests: [{ choices: ['play', 'play', 'play'], ended: { end: 'lost', stat: 'full' } }],
    note: `${hostile}\n\u2028${'${alert(1)}'}`,
  }
}

const scripts = (html: string) =>
  [...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map((m) => m[0])

describe('the downloaded game', () => {
  it('credits the artwork and carries the template licence offline', async () => {
    const html = await exportHtml(project(), graduationJa.code, graduationJa.export)
    expect(html).toContain('Copyright (c) 2026 11gather11')
    expect(html).toContain('Permission is hereby granted')
    expect(html).toContain('https://creativecommons.org/licenses/by/4.0/')
  })

  it('opens again as the same project', async () => {
    const html = await exportHtml(project(), graduationJa.code, graduationJa.export)
    expect(readExport(html)).toEqual(project())
  })

  it('carries what the learner typed only as escaped data, never as markup or code', async () => {
    const html = await exportHtml(project(), graduationJa.code, graduationJa.export)
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<b>')
    expect(html).not.toContain('\u2028')
    // Exactly the data block and the program, and only the data block mentions the name.
    const [data, program] = scripts(html)
    expect(scripts(html)).toHaveLength(2)
    expect(data).toMatch(/^<script type="application\/json" id="nyanbit-game">/)
    expect(program).not.toContain('\\u003cb')
    expect(program).not.toContain('alert')
  })

  it('allows only its own script and no network, images or forms', async () => {
    const html = await exportHtml(project(), graduationEn.code, graduationEn.export)
    const policy = /http-equiv="Content-Security-Policy" content="([^"]+)"/.exec(html)?.[1] ?? ''
    const program = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? ''
    const hash = createHash('sha256').update(program).digest('base64')
    expect(policy.split('; ')).toEqual([
      "default-src 'none'",
      `script-src 'sha256-${hash}'`,
      "style-src 'unsafe-inline'",
      "img-src 'none'",
      "base-uri 'none'",
      "form-action 'none'",
    ])
    expect(program).not.toMatch(
      /innerHTML|outerHTML|insertAdjacentHTML|eval\(|new Function|fetch\(|XMLHttpRequest|https?:/,
    )
  })

  it('does not open a file this page did not make', () => {
    expect(readExport('<html><body>cat</body></html>')).toBeUndefined()
    expect(
      readExport(
        '<script type="application/json" id="nyanbit-game">{"format":"nyanbit-cat-game","version":1,"project":{}}</script>',
      ),
    ).toBeUndefined()
  })
})
