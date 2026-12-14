import { describe, expect, it } from 'vite-plus/test'

import { codeLanguages } from '../lesson/practice'
import { carriedIndent, highlight } from './highlight'

const kinds = (code: string, language: Parameters<typeof highlight>[1]) =>
  highlight(code, language)
    .filter((token) => token.kind !== 'plain')
    .map((token) => [token.kind, token.text])

describe('highlight', () => {
  it.each(codeLanguages)('gives back exactly the text it was given in %s', (language) => {
    for (const code of [
      'let catName = "もち";\ncatName = \'きなこ\'; // 2行目',
      'for i in range(1, 4):\n    print("なで", i)  # くり返す',
      '"unfinished\nnext = 1',
      '<script>alert(1)</script>',
      '',
    ])
      expect(
        highlight(code, language)
          .map((token) => token.text)
          .join(''),
      ).toBe(code)
  })

  it('colours keywords, strings, numbers and comments in JavaScript', () => {
    expect(kinds('let times = 3; // three\nconsole.log("pet " + i);', 'js')).toEqual([
      ['kw', 'let'],
      ['num', '3'],
      ['com', '// three'],
      ['str', '"pet "'],
    ])
  })

  it('reads # as a comment in Python but not inside a string', () => {
    expect(kinds('print("#1")  # note\ndef pet():', 'python')).toEqual([
      ['kw', 'print'],
      ['str', '"#1"'],
      ['com', '# note'],
      ['kw', 'def'],
    ])
  })

  it('stops an unclosed quote at the end of its line', () => {
    expect(kinds('let a = "oops\nlet b = 1', 'ts')).toEqual([
      ['kw', 'let'],
      ['str', '"oops'],
      ['kw', 'let'],
      ['num', '1'],
    ])
  })
})

describe('carriedIndent', () => {
  it('keeps the indentation of the line the cursor is on', () => {
    expect(carriedIndent('for i in range(3):\n    print(i)')).toBe('    ')
    expect(carriedIndent('if (hungry) {\n\t  feed();')).toBe('\t  ')
    expect(carriedIndent('let x = 1')).toBe('')
  })
})
