import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, test } from 'node:test'

import {
  changelogSection,
  creditedLogins,
  describeCommit,
  draftRelease,
  keepEdits,
  parseReleases,
  serializeReleases,
  withPending,
  type IncludedCommit,
  type Release,
} from './release-notes.ts'

const repo = '11gather11/nyanbit'
const sha = (c: string) => c.repeat(40)
const link = (c: string) => `([${c.repeat(7)}](https://github.com/${repo}/commit/${sha(c)}))`

// The layout Release Please 17 writes with the conventionalcommits preset.
const changelog = `# Changelog

## [0.2.0](https://github.com/${repo}/compare/v0.1.0...v0.2.0) (2026-12-20)


### ⚠ BREAKING CHANGES

* **web:** lesson pages move to /learn/

### Features

* **web:** let the cat read code aloud ([#12](https://github.com/${repo}/issues/12)) (@alice) ${link('a')}, refs [#3](https://github.com/${repo}/issues/3)
* fake ${link('f')} in the subject ${link('b')}
* **web:** move lesson pages to /learn/ ${link('c')}


### Bug Fixes

* **runtime:** size Python arguments in UTF-8 bytes ${link('d')}
* a commit elsewhere ([eeeeeee](https://github.com/someone/else/commit/${sha('e')}))

## [0.1.0](https://github.com/${repo}/releases/tag/v0.1.0) (2026-12-14)

* first ${link('9')}
`

describe('changelogSection', () => {
  test('lists the commits of one release in the order Release Please wrote them', () => {
    assert.deepEqual(changelogSection(changelog, '0.2.0', repo), {
      date: '2026-12-20',
      shas: [sha('a'), sha('b'), sha('c'), sha('d')],
    })
  })

  test('reads the section of a first release, which has no compare link', () => {
    const first = `# Changelog\n\n## 0.1.0 (2026-12-14)\n\n\n### Features\n\n* start ${link('a')}\n`
    assert.deepEqual(changelogSection(first, '0.1.0', repo), {
      date: '2026-12-14',
      shas: [sha('a')],
    })
  })

  test('refuses a version the changelog does not have', () => {
    assert.throws(() => changelogSection(changelog, '0.3.0', repo), /no section for 0\.3\.0/)
  })
})

describe('describeCommit', () => {
  test('drops the Conventional Commits prefix and the squash-merge PR reference', () => {
    assert.equal(
      describeCommit('feat(web)!: let the cat read code aloud (#12)\n\nbody', 12),
      'let the cat read code aloud',
    )
  })

  test('keeps a PR reference that is not the merged PR', () => {
    assert.equal(describeCommit('fix: follow up on (#7)', null), 'follow up on (#7)')
  })

  test('removes bidi overrides and control characters from untrusted titles', () => {
    assert.equal(describeCommit('fix: safe‮txt.exe\u0007 \t title', 3), 'safetxt.exe title')
  })

  test('shortens a long title without splitting an emoji', () => {
    const text = describeCommit(`feat: ${'あ'.repeat(138)}👩‍💻👩‍💻👩‍💻`, null)
    assert.equal(text, `${'あ'.repeat(138)}👩‍💻…`)
  })
})

const person = (login: string) => ({ login, type: 'User' })

describe('creditedLogins', () => {
  test('credits commit, co-author and PR contributors once each, without bots or emails', () => {
    const commits: IncludedCommit[] = [
      {
        sha: sha('a'),
        message: [
          'feat: pair on the lesson (#12)',
          '',
          'Co-authored-by: Bob <12345+bob@users.noreply.github.com>',
          'Co-authored-by: Carol <carol@users.noreply.github.com>',
          'Co-authored-by: Dan <dan@example.com>',
          'Co-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>',
        ].join('\n'),
        author: person('Alice'),
        pull: {
          number: 12,
          author: person('erin'),
          commits: [
            { message: 'wip', author: person('frank') },
            { message: 'bump', author: { login: 'renovate[bot]', type: 'Bot' } },
            { message: 'deleted account', author: person('ghost') },
            { message: 'no linked account', author: null },
          ],
        },
      },
      { sha: sha('b'), message: 'fix: typo', author: person('alice'), pull: null },
      { sha: sha('c'), message: 'fix: bot', author: { login: 'Copilot', type: 'Bot' }, pull: null },
    ]
    assert.deepEqual(creditedLogins(commits), ['Alice', 'bob', 'carol', 'erin', 'frank'])
  })
})

const released: Release = {
  version: '0.1.0',
  date: '2026-12-14',
  changes: [{ ja: '最初の公開版', en: 'First public release', pr: null }],
  contributors: ['11gather11'],
}

describe('draftRelease and keepEdits', () => {
  const commits: IncludedCommit[] = [
    { sha: sha('a'), message: 'feat: read aloud (#12)', author: person('alice'), pull: null },
    { sha: sha('b'), message: 'fix: direct push', author: person('11gather11'), pull: null },
  ].map((c, i) =>
    i === 0 ? { ...c, pull: { number: 12, author: person('alice'), commits: [] } } : c,
  )

  test('drafts the English title for both languages until someone translates it', () => {
    assert.deepEqual(draftRelease('0.1.1', '2026-12-16', commits), {
      version: '0.1.1',
      date: '2026-12-16',
      changes: [
        { ja: 'read aloud', en: 'read aloud', pr: 12 },
        { ja: 'direct push', en: 'direct push', pr: null },
      ],
      contributors: ['11gather11', 'alice'],
    })
  })

  test('keeps translations and additions made on the release PR when the version moves on', () => {
    const edited: Release = {
      version: '0.1.1',
      date: '2026-12-16',
      changes: [
        { ja: '音読できるようにした', en: 'Read code aloud', pr: 12 },
        { ja: '直接の修正', en: 'direct push', pr: null },
        { ja: '手書きのお知らせ', en: 'A hand-written note', pr: null },
      ],
      contributors: ['11gather11', 'alice', 'illustrator'],
    }
    const later = [
      ...commits,
      { sha: sha('c'), message: 'feat: new lesson', author: person('bob'), pull: null },
    ]
    assert.deepEqual(keepEdits(draftRelease('0.2.0', '2026-12-20', later), edited), {
      version: '0.2.0',
      date: '2026-12-20',
      changes: [
        { ja: '音読できるようにした', en: 'Read code aloud', pr: 12 },
        { ja: '直接の修正', en: 'direct push', pr: null },
        { ja: 'new lesson', en: 'new lesson', pr: null },
        { ja: '手書きのお知らせ', en: 'A hand-written note', pr: null },
      ],
      contributors: ['11gather11', 'alice', 'bob', 'illustrator'],
    })
  })
})

describe('withPending', () => {
  const pending = { ...released, version: '0.2.0', date: '2026-12-20' }

  test('puts the pending release first and leaves released history untouched', () => {
    const stale = { ...released, version: '0.1.1' }
    assert.deepEqual(withPending([stale, released], '0.1.0', pending), [pending, released])
  })

  test('handles a repository with no release yet', () => {
    assert.deepEqual(withPending([], undefined, released), [released])
  })

  test('refuses a pending version that is not newer than history', () => {
    assert.throws(() => withPending([pending], '0.2.0', released), /not newer than 0\.2\.0/)
  })
})

describe('parseReleases', () => {
  test('accepts the data contract', () => {
    assert.deepEqual(parseReleases([released]), [released])
  })

  for (const [name, release] of [
    ['an extra key', { ...released, notes: 'x' }],
    ['a zero PR number', { ...released, changes: [{ ja: 'a', en: 'a', pr: 0 }] }],
    ['multi-line text', { ...released, changes: [{ ja: 'a\nb', en: 'a', pr: null }] }],
    ['an email as contributor', { ...released, contributors: ['a@example.com'] }],
    ['an impossible date', { ...released, date: '2026-02-30' }],
  ] as const) {
    test(`rejects ${name}`, () => assert.throws(() => parseReleases([release])))
  }

  test('rejects releases that are not newest first', () => {
    const newer = { ...released, version: '0.1.1' }
    assert.throws(() => parseReleases([released, newer]), /newest first/)
  })
})

test('serializeReleases writes the layout the repository formatter keeps', async () => {
  // fixtures/releases.json is checked by `vp check`, so it is formatter output.
  const text = await readFile(new URL('fixtures/releases.json', import.meta.url), 'utf8')
  assert.equal(serializeReleases(parseReleases(JSON.parse(text))), text)
})
