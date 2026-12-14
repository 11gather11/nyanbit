import { beforeEach, describe, expect, it } from 'vite-plus/test'

import { clearedSet, emptySaved, parseSaved, withCleared } from './saved'

describe('reading saved progress', () => {
  it.each([null, '', '{', '[]', '"x"', 'null', '{"cleared":[1]}'])(
    'treats %j as nothing saved',
    (raw) => {
      expect(parseSaved(raw)).toEqual(emptySaved)
    },
  )

  it('keeps only known activities with a real time', () => {
    const raw = JSON.stringify({
      version: 1,
      cleared: { 'first-steps': 5, sequence: 'yes', variables: -1, practice: null, quiz: 9 },
      resume: { variables: { index: 2 }, quiz: 1 },
    })
    expect(parseSaved(raw)).toEqual({
      cleared: { 'first-steps': 5 },
      resume: { variables: { index: 2 } },
    })
  })
})

describe('clearing', () => {
  it('keeps the first time and never counts an activity twice', () => {
    const once = withCleared(emptySaved, 'sequence', 100)
    const twice = withCleared(once, 'sequence', 200)
    expect(twice).toBe(once)
    expect(twice.cleared).toEqual({ sequence: 100 })
    expect([...clearedSet(twice)]).toEqual(['sequence'])
  })
})

describe('storage', () => {
  const store = new Map<string, string>()
  beforeEach(() => {
    store.clear()
    Object.assign(globalThis, {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
      },
    })
  })

  it('stores what was cleared and where a lesson was left, and nothing the learner typed', async () => {
    const { markCleared, saveResume } = await import('./saved')
    expect(markCleared('practice')).toBe(true)
    expect(markCleared('practice')).toBe(false)
    saveResume('variables', { index: 3, picks: { predict: [1] } })

    const stored = JSON.parse(store.get('nyanbit:progress') ?? '{}')
    expect(Object.keys(stored).sort()).toEqual(['cleared', 'resume', 'version'])
    expect(Object.keys(stored.cleared)).toEqual(['practice'])
    expect(stored.resume).toEqual({ variables: { index: 3, picks: { predict: [1] } } })

    saveResume('variables', undefined)
    expect(JSON.parse(store.get('nyanbit:progress') ?? '{}').resume).toEqual({})
  })
})
