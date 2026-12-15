import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'

import { describe, expect, it } from 'vite-plus/test'

import type { Locale } from '../lesson/types'
import { visibleItems } from '../notebook/model'
import { narration } from './narration'
import { shop } from './orders'
import recordings from './recordings.json'
import { show, start, type Step } from './story'

function follow(step: Step, ...actions: string[]) {
  return actions.reduce<Step>((here, name) => {
    const next = show(here, 'ja').actions.find((action) => action.text === name)
    if (!next) throw new Error(`${show(here, 'ja').title} has no option ${name}`)
    return next.to
  }, step)
}

function explore(locale: Locale) {
  const steps: Step[] = [start]
  const visited = new Set<string>()
  const screens = []
  for (const step of steps) {
    const key = JSON.stringify(step)
    if (visited.has(key)) continue
    visited.add(key)
    const frame = show(step, locale)
    screens.push({ frame, step })
    steps.push(...frame.actions.map((a) => a.to))
  }
  return screens
}

describe('The first job', () => {
  const marked = follow(start, 'ごはんをあげる', '「あげた」と記録する')
  const question = follow(
    marked,
    'わからない。見てみる',
    'ユイさんに聞いてみる',
    'AI（エーアイ）に相談する',
  )
  const shared = follow(question, '別のスマホでも見たい', 'そのノート、どこにあるの？')
  const sent = follow(shared, 'ノートに印を送る')
  const seen = follow(sent, 'ユイさんのスマホで開く')
  const train = follow(seen, 'ユイさんの返事を見る', '次は、電波のない時', 'AIに表示の案を聞く')

  it.each(['見えると思う', '見えないと思う', 'わからない。見てみる'])(
    'a guess never changes either record (%s)',
    (choice) => {
      expect(show(follow(marked, choice), 'ja').picture).toMatchObject({
        kind: 'phones',
        desk: { mine: true, shared: false, reading: 'blank' },
      })
    },
  )

  it('reopening keeps a local record, and adding the missing context reaches the shared notebook', () => {
    const reopened = follow(question, 'あとで見返したい', '閉じて、開き直す')
    expect(show(reopened, 'ja').picture).toMatchObject({
      kind: 'phones',
      desk: { mine: true, shared: false, reading: 'blank' },
    })
    expect(follow(reopened, '「別のスマホで」と伝える', 'そのノート、どこにあるの？')).toEqual(
      shared,
    )
    expect(follow(shared, 'AIにもっとやさしく聞く', 'ノートに印を送る')).toEqual(sent)
    expect(show(sent, 'ja').picture).toMatchObject({ desk: { shared: true, reading: 'blank' } })
    expect(follow(sent, 'ネットって何？', 'ユイさんのスマホで開く')).toEqual(seen)
    expect(show(seen, 'ja').picture).toMatchObject({ desk: { shared: true, reading: 'marked' } })
  })

  it('getting test advice does not run either test, and a new rule must earn both observations again', () => {
    const self = follow(train, '自分で試す')
    expect(follow(train, 'AIに試し方を聞く', '自分で試す')).toEqual(self)
    const surprise = follow(self, '電波ありで開く', '電波なしで開く')
    expect(show(surprise, 'ja').picture).toMatchObject({
      trials: { online: 'done', offline: 'notYet' },
    })
    const change = follow(surprise, 'ユイさんの様子を見る', '決め方を変える')
    const stalled = follow(change, 'いつでも', '電波なしで開く', '電波ありで開く')
    expect(follow(stalled, '決め方を変える')).toEqual(change)
    const corrected = follow(change, '読めなかった時だけ')
    expect(show(corrected, 'ja').picture).toEqual({ kind: 'trial', trials: {} })
    for (const [first, second] of [
      ['電波ありで開く', '電波なしで開く'],
      ['電波なしで開く', '電波ありで開く'],
    ] as const) {
      const once = follow(corrected, first)
      expect(show(once, 'ja').actions.map((a) => a.text)).toEqual([second])
      const result = follow(once, second, '作った手順を見てみる')
      expect(show(result, 'ja').picture).toEqual({
        kind: 'program',
        trials: { online: 'done', offline: 'unknown' },
      })
    }
  })

  it('using the AI suggestion first leaves the human question open', () => {
    const handover = follow(
      shop(),
      'AIに方法を聞く',
      '見本で試す',
      'ねこパンを渡す',
      'メモの中も見る',
    )
    expect(show(handover, 'ja').actions.map((a) => a.text)).toEqual(['ユイさんに聞いてみる'])
    expect(show(follow(handover, 'ユイさんに聞いてみる'), 'ja').speaker).toBe('yui')
  })

  it.each(['history', 'practice'] as const)(
    'identical lists conceal different data, the learner chooses which idea fits (%s)',
    (need) => {
      const options = follow(shop(need), '消したあと、どうするの？', 'ふたつの案を見る')
      const pick = (choice: string) => follow(options, choice, 'ねこパンを渡す')
      const hidden = pick('一覧から隠す')
      const removed = pick('記録ごと消す')
      const visible = (step: Step) => {
        const { picture } = show(step, 'ja')
        if (picture.kind !== 'orders') throw new Error('Expected the order list')
        return visibleItems(picture.book, picture.all)
      }
      expect(visible(hidden)).toEqual(visible(removed))
      expect(visible(hidden).map((i) => i.name)).toEqual(['食パン'])
      const inspect = (step: Step) => follow(step, 'メモの中も見る')
      expect(visible(inspect(hidden))).toContainEqual({ id: 1, name: 'ねこパン', marked: true })
      expect(visible(inspect(removed))).toEqual(visible(removed))
      const correct = need === 'history' ? hidden : removed
      const wrong = need === 'history' ? removed : hidden
      const labels = (step: Step) => show(inspect(step), 'ja').actions.map((a) => a.text)
      expect(labels(correct)).toEqual(['この案を使ってもらう', 'もう一方も試す'])
      expect(labels(wrong)).toEqual(labels(correct))
      expect(follow(inspect(correct), 'この案を使ってもらう')).toMatchObject({
        order: { place: 'solved', need },
      })
      const response = follow(inspect(wrong), 'この案を使ってもらう')
      expect(show(response, 'ja').speaker).toBe('yui')
      expect(follow(response, 'もう一方も試す', 'ねこパンを渡す')).toEqual(correct)
      expect(follow(inspect(correct), 'もう一方も試す', 'ねこパンを渡す')).toEqual(wrong)
    },
  )

  it.each(['ja', 'en'] as const)(
    'offers a way to return from every reachable screen in %s',
    (locale) => {
      const screens = explore(locale)
      const key = (s: Step) => JSON.stringify(s)
      const back = new Set([key(start)])
      let previous = 0
      while (back.size > previous) {
        previous = back.size
        for (const { step, frame } of screens) {
          if (frame.actions.some((a) => back.has(key(a.to)))) back.add(key(step))
        }
      }
      expect(back.size).toEqual(screens.length)
      for (const { frame } of screens) {
        expect(frame.actions.length).toBeLessThanOrEqual(3)
        expect(new Set(frame.actions.map((a) => a.text)).size).toBe(frame.actions.length)
      }
    },
  )

  it('covers the exact Japanese screens with matching audio files, including all choices and retries', () => {
    const expected = new Set(explore('ja').map(({ frame }) => narration(frame, 'ja')))
    expect(new Set(Object.keys(recordings))).toEqual(expected)
    const files = Object.values(recordings).map((c) => c.file)
    const folder = new URL('../../public/first-job/', import.meta.url)
    expect(readdirSync(folder).sort()).toEqual(files.sort())
    for (const file of files) {
      const hash = createHash('sha256')
        .update(readFileSync(new URL(file, folder)))
        .digest('hex')
      expect(file).toMatch(new RegExp(`-${hash.slice(0, 10)}[.]mp3$`))
    }
  })
})
