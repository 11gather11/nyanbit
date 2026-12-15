import { describe, expect, it } from 'vite-plus/test'

import { limits } from './model'
import { readStamp, stampLine } from './stamp'

describe('editing the check label', () => {
  it.each(['しまった', '📒'.repeat(limits.stamp), 'a"b', 'a\\b', '“＝”', 'A = B'])(
    'can edit the line generated for %s',
    (text) => {
      expect(readStamp(stampLine(text))).toEqual({ ok: true, value: text })
    },
  )

  it('reads a single assignment even with a different quote style', () => {
    expect(readStamp("stamp='Did it';")).toEqual({ ok: true, value: 'Did it' })
  })

  it.each([
    ['stamp == "Done"', 'compare'],
    ['stamp ＝ "入れた"', 'fullWidth'],
    ['stamp = 入れた', 'unquoted'],
    ['stamp = "入れた', 'unclosed'],
    ['stamp = ""', 'noValue'],
    ['stamp = " 入れた "', 'padding'],
    ['stamp = "yes";alert(1)', 'extra'],
    ['stamp = "yes\\nno"', 'noValue'],
    ['stamp = "\\\\n"; x = "oops"', 'escape'],
    ['stamp = "1234567890123"', 'tooLong'],
  ])('refuses %s with an actionable reason', (source, error) => {
    expect(readStamp(source)).toMatchObject({ ok: false, error })
  })
})
