import { describe, expect, it } from 'vite-plus/test'

import { errorKind, pythonDiagnostic, stackLine, transformDiagnostic } from './diagnostics'

describe('diagnostics', () => {
  it('reads the error and the learner’s line from a CPython traceback', () => {
    const runtime = [
      'Traceback (most recent call last):',
      '  File "<string>", line 3, in <module>',
      "NameError: name 'cat_nmae' is not defined. Did you mean: 'cat_name'?",
      '',
    ].join('\n')
    expect(pythonDiagnostic(runtime, 1)).toEqual({
      kind: 'runtime',
      name: 'NameError',
      message: "name 'cat_nmae' is not defined. Did you mean: 'cat_name'?",
      line: 3,
    })
    const syntax = [
      '  File "<string>", line 2',
      '    print(',
      '         ^',
      "SyntaxError: '(' was never closed",
    ].join('\n')
    expect(pythonDiagnostic(syntax, 1)).toMatchObject({ kind: 'syntax', line: 2 })
    expect(pythonDiagnostic('', 3)).toEqual({ kind: 'runtime', name: 'SystemExit', message: '3' })
  })

  it('finds the line in a QuickJS stack and in a Sucrase error', () => {
    expect(stackLine('    at <eval> (main.ts:6:13)\n', 'main.ts')).toBe(6)
    expect(stackLine('    at <eval> (prelude.js:4)\n', 'main.js')).toBeUndefined()
    const error = Object.assign(new SyntaxError('Unexpected token, expected "," (2:11)'), {
      loc: { line: 2, column: 11 },
    })
    expect(transformDiagnostic(error)).toEqual({
      kind: 'syntax',
      name: 'SyntaxError',
      message: 'Unexpected token, expected ","',
      line: 2,
    })
  })

  it('sorts errors into kinds a hint can address, whatever the language calls them', () => {
    const kind = (name: string, message = '') => errorKind({ kind: 'runtime', name, message })
    expect(kind('ReferenceError')).toBe('name')
    expect(kind('NameError')).toBe('name')
    expect(kind('IndentationError')).toBe('indent')
    expect(kind('InternalError', 'out of memory')).toBe('memory')
    expect(kind('RangeError', 'Maximum call stack size exceeded')).toBe('recursion')
    expect(kind('EOFError')).toBe('input')
    expect(kind('MyOwnError')).toBe('other')
  })
})
