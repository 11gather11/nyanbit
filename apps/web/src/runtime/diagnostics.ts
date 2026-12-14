import type { Diagnostic } from './protocol'

const pythonSyntax = new Set(['SyntaxError', 'IndentationError', 'TabError'])

/** Reads the last error from CPython's traceback. Programs run with `-c`, so their file is `<string>`. */
export function pythonDiagnostic(stderr: string, exitCode: number): Diagnostic {
  const last = stderr.trimEnd().split('\n').at(-1) ?? ''
  const error = /^([A-Za-z_][\w.]*)(?::\s?(.*))?$/.exec(last)
  const line = [...stderr.matchAll(/File "<string>", line (\d+)/g)].at(-1)?.[1]
  const name = error?.[1] ?? 'SystemExit'
  const message = error ? (error[2] ?? '') : String(exitCode)
  return {
    kind: pythonSyntax.has(name) ? 'syntax' : 'runtime',
    name,
    message,
    ...(line ? { line: Number(line) } : {}),
  }
}

/** Finds the learner's line in a QuickJS stack such as `at <eval> (main.js:2:7)`. */
export function stackLine(stack: string, file: string): number | undefined {
  const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const found = new RegExp(`${escaped}:(\\d+)`).exec(stack)
  return found ? Number(found[1]) : undefined
}

/** Sucrase reports `Unexpected token (2:11)`; the position moves into `line`. */
export function transformDiagnostic(error: unknown): Diagnostic {
  const message = error instanceof Error ? error.message : String(error)
  const loc = (error as { readonly loc?: { readonly line?: unknown } } | undefined)?.loc
  const line = typeof loc?.line === 'number' ? loc.line : undefined
  return {
    kind: 'syntax',
    name: 'SyntaxError',
    message: message.replace(/\s*\(\d+:\d+\)$/, ''),
    ...(line ? { line } : {}),
  }
}

// What kind of mistake an error points to. Names come from the engine or the learner's own
// classes, so only this category, never the name or message, is safe to hand to an AI.
export const errorKinds = [
  'name',
  'syntax',
  'indent',
  'type',
  'zero',
  'input',
  'memory',
  'recursion',
  'other',
] as const
export type ErrorKind = (typeof errorKinds)[number]

export function errorKind({ name, message }: Diagnostic): ErrorKind {
  switch (name) {
    case 'ReferenceError':
    case 'NameError':
    case 'UnboundLocalError':
      return 'name'
    case 'SyntaxError':
      return 'syntax'
    case 'IndentationError':
    case 'TabError':
      return 'indent'
    case 'TypeError':
    case 'AttributeError':
      return 'type'
    case 'ZeroDivisionError':
      return 'zero'
    case 'EOFError':
      return 'input'
    case 'MemoryError':
      return 'memory'
    case 'RecursionError':
      return 'recursion'
  }
  if (/out of memory/i.test(message)) return 'memory'
  if (/stack overflow|call stack/i.test(message)) return 'recursion'
  return 'other'
}
