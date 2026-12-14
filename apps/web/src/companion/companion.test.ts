import { beforeEach, describe, expect, it } from 'vite-plus/test'

import { emptyCompanion, parseCompanion, parseNickname, serializeCompanion } from './companion'

const name = (raw: string) => {
  const result = parseNickname(raw)
  return result.ok ? result.name : result.reason
}

describe('nicknames', () => {
  it('keeps Japanese, emoji and spaces between words', () => {
    expect(name('みけ')).toBe('みけ')
    expect(name('\u{1f408}\u200d\u2b1bくろ')).toBe('\u{1f408}\u200d\u2b1bくろ')
    expect(name('  Mi   ke ')).toBe('Mi ke')
  })

  it('counts what people see as one character, up to eight', () => {
    expect(name('ねこねこねこねこ')).toBe('ねこねこねこねこ')
    expect(name('ねこねこねこねこね')).toBe('tooLong')
    expect(name('👩‍👩‍👧‍👦'.repeat(8))).toBe('👩‍👩‍👧‍👦'.repeat(8))
  })

  it('drops control and direction characters that could hide or flip text', () => {
    expect(name('ta\u202ema\u0000\u200b')).toBe('tama')
    expect(name('\u202e\u200f')).toBe('empty')
    expect(name('a\nb')).toBe('a b')
  })

  it('refuses an empty name', () => {
    expect(name('')).toBe('empty')
    expect(name('   ')).toBe('empty')
  })
})

describe('reading the stored cat', () => {
  it.each([null, '', '{', '[]', 'null', '{"cat":{"name":"x"}}', '{"version":2,"firstFix":true}'])(
    'treats %j as nothing stored',
    (raw) => {
      expect(parseCompanion(raw)).toEqual(emptyCompanion)
    },
  )

  it('falls back field by field, but never keeps a name it would refuse', () => {
    expect(
      parseCompanion(
        JSON.stringify({
          version: 1,
          cat: { name: ' みけ ', coat: 'neon', pattern: 'tabby', wear: 'cape' },
          firstFix: 'yes',
        }),
      ),
    ).toEqual({
      cat: { name: 'みけ', coat: 'ginger', pattern: 'tabby', wear: undefined },
      firstFix: false,
    })
    expect(
      parseCompanion(JSON.stringify({ version: 1, cat: { name: '123456789' }, firstFix: true })),
    ).toEqual({ cat: undefined, firstFix: true })
  })

  it('round-trips what it writes', () => {
    const record = parseCompanion(
      JSON.stringify({
        version: 1,
        cat: { name: 'たま', coat: 'gray', pattern: 'socks', wear: 'bow' },
        firstFix: true,
      }),
    )
    expect(parseCompanion(serializeCompanion(record))).toEqual(record)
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

  it('keeps the cat apart from progress and earns the bug fix only once', async () => {
    const { markFirstFix, saveCat } = await import('./companion')
    const parsed = parseNickname('みけ')
    if (!parsed.ok) throw new Error('name refused')
    saveCat({ name: parsed.name, coat: 'snow', pattern: 'patch', wear: undefined })
    expect(markFirstFix()).toBe(true)
    expect(markFirstFix()).toBe(false)

    expect([...store.keys()]).toEqual(['nyanbit:companion'])
    expect(JSON.parse(store.get('nyanbit:companion') ?? '{}')).toEqual({
      version: 1,
      cat: { name: 'みけ', coat: 'snow', pattern: 'patch' },
      firstFix: true,
    })
  })
})
