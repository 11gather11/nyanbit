import { describe, expect, it } from 'vite-plus/test'

import {
  display,
  emptyDesk,
  read,
  ready,
  send,
  tryRule,
  write,
  type Desk,
  type Reading,
  type Rule,
  type Trials,
} from './record'

const desk = (more: Partial<Desk> = {}): Desk => ({ ...emptyDesk, ...more })

describe('passing on the breakfast record', () => {
  it('starts with nothing written, nothing shared and nothing opened', () => {
    expect(emptyDesk).toEqual({ mine: false, shared: false, reading: 'unopened' })
  })

  it('writing marks only my phone', () => {
    expect(write(emptyDesk)).toEqual(desk({ mine: true }))
  })

  it('sending puts my mark on the shared record', () => {
    expect(send(write(emptyDesk))).toEqual(desk({ mine: true, shared: true }))
  })

  it('sending without writing first shares nothing', () => {
    expect(send(emptyDesk)).toEqual(emptyDesk)
  })

  it('sending again, or sending an empty phone, keeps a mark that already arrived', () => {
    const sent = send(write(emptyDesk))
    expect(send(sent)).toEqual(sent)
    expect(send(desk({ shared: true }))).toEqual(desk({ shared: true }))
  })

  it('sending does not change what the next person last saw until they read again', () => {
    const seen = read(write(emptyDesk), 'online')
    expect(seen.reading).toBe('blank')
    expect(send(seen).reading).toBe('blank')
    expect(read(send(seen), 'online').reading).toBe('marked')
  })

  it.each([
    [false, 'online', 'blank'],
    [true, 'online', 'marked'],
    [false, 'offline', 'offline'],
    [true, 'offline', 'offline'],
  ] as const)('reading a shared record marked=%s while %s gives %s', (shared, signal, reading) => {
    expect(read(desk({ shared }), signal)).toEqual(desk({ shared, reading }))
  })

  it('losing the signal hides what the screen showed before', () => {
    const seen = read(send(write(emptyDesk)), 'online')
    expect(seen.reading).toBe('marked')
    expect(read(seen, 'offline').reading).toBe('offline')
  })

  it('only my phone knows a record that was never sent', () => {
    const written = write(emptyDesk)
    expect(display(read(written, 'online').reading, 'guess')).toBe('noRecord')
  })
})

describe('what the screen says', () => {
  const rules: readonly Rule[] = ['guess', 'cautious', 'alwaysAsk']

  it.each(rules)('%s shows unopened before anything is read', (rule) => {
    expect(display('unopened', rule)).toBe('unopened')
  })

  it.each([
    ['marked', 'guess', 'done'],
    ['blank', 'guess', 'noRecord'],
    ['offline', 'guess', 'notYet'],
    ['marked', 'cautious', 'done'],
    ['blank', 'cautious', 'noRecord'],
    ['offline', 'cautious', 'unknown'],
    ['marked', 'alwaysAsk', 'unknown'],
    ['blank', 'alwaysAsk', 'unknown'],
    ['offline', 'alwaysAsk', 'unknown'],
  ] as const)('%s under %s shows %s', (reading: Reading, rule: Rule, shown) => {
    expect(display(reading, rule)).toBe(shown)
  })
})

describe('trying a rule with and without signal', () => {
  const recorded = send(write(emptyDesk))

  it('records what the rule shows after reading again', () => {
    expect(tryRule(recorded, 'cautious', 'online', {})).toEqual({ online: 'done' })
  })

  it('keeps the result for the other signal', () => {
    const online = tryRule(recorded, 'cautious', 'online', {})
    expect(tryRule(recorded, 'cautious', 'offline', online)).toEqual({
      online: 'done',
      offline: 'unknown',
    })
  })

  it('reads again instead of trusting the last screen', () => {
    const stale = desk({ shared: true, reading: 'blank' })
    expect(tryRule(stale, 'cautious', 'online', {})).toEqual({ online: 'done' })
  })

  it('replaces an earlier try with the same signal', () => {
    expect(tryRule(recorded, 'cautious', 'offline', { offline: 'notYet' })).toEqual({
      offline: 'unknown',
    })
  })

  const both = (rule: Rule): Trials =>
    tryRule(recorded, rule, 'offline', tryRule(recorded, rule, 'online', {}))

  it.each([
    ['cautious', true],
    ['guess', false],
    ['alwaysAsk', false],
  ] as const)('%s is ready after trying both signals: %s', (rule, expected) => {
    expect(ready(both(rule))).toBe(expected)
  })

  it.each([{}, { online: 'done' }, { offline: 'unknown' }] as const)(
    'is not ready with only %j',
    (trials) => {
      expect(ready(trials)).toBe(false)
    },
  )
})
