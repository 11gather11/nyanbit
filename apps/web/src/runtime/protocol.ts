import type { CodeLanguage } from '../lesson/practice'

// One WebAssembly engine runs each code language. TypeScript runs on QuickJS once its types are removed.
export type Engine = 'quickjs' | 'python'

export const engineOf: Readonly<Record<CodeLanguage, Engine>> = {
  js: 'quickjs',
  ts: 'quickjs',
  python: 'python',
}

export type Limits = {
  // Source length in UTF-16 code units.
  readonly sourceChars: number
  // Everything printed to both streams, in UTF-16 code units, and the number of writes.
  readonly outputChars: number
  readonly outputWrites: number
  // Downloading and compiling an engine the first time.
  readonly loadMs: number
  // From creating a worker until the learner's code starts.
  readonly bootMs: number
  // From the start of the learner's code until it ends.
  readonly runMs: number
}

export const limits: Limits = {
  sourceChars: 8000,
  outputChars: 8000,
  outputWrites: 1000,
  loadMs: 90_000,
  bootMs: 10_000,
  runMs: 4000,
}

export type Stream = 'stdout' | 'stderr'
export type Chunk = { readonly stream: Stream; readonly text: string }

export type Diagnostic = {
  // syntax: the program never started. runtime: it started and then failed.
  readonly kind: 'syntax' | 'runtime'
  readonly name: string
  readonly message: string
  // 1-based, in the learner's own source.
  readonly line?: number
}

export type WorkerRequest = {
  readonly module: WebAssembly.Module
  readonly language: CodeLanguage
  readonly source: string
  readonly outputChars: number
  readonly outputWrites: number
}

export type WorkerMessage =
  | { readonly type: 'start' }
  | { readonly type: 'output'; readonly chunk: Chunk }
  | { readonly type: 'done'; readonly diagnostic?: Diagnostic }
  | { readonly type: 'outputLimit' }
  // The engine itself broke before the learner's code could run.
  | { readonly type: 'fail' }

export function readWorkerMessage(data: unknown): WorkerMessage | undefined {
  if (!isRecord(data)) return undefined
  switch (data['type']) {
    case 'start':
    case 'outputLimit':
    case 'fail':
      return { type: data['type'] }
    case 'output': {
      const chunk = data['chunk']
      if (!isRecord(chunk) || typeof chunk['text'] !== 'string') return undefined
      const stream = chunk['stream']
      if (stream !== 'stdout' && stream !== 'stderr') return undefined
      return { type: 'output', chunk: { stream, text: chunk['text'] } }
    }
    case 'done': {
      if (data['diagnostic'] === undefined) return { type: 'done' }
      const diagnostic = readDiagnostic(data['diagnostic'])
      return diagnostic && { type: 'done', diagnostic }
    }
    default:
      return undefined
  }
}

function readDiagnostic(value: unknown): Diagnostic | undefined {
  if (!isRecord(value)) return undefined
  const { kind, name, message, line } = value
  if (kind !== 'syntax' && kind !== 'runtime') return undefined
  if (typeof name !== 'string' || typeof message !== 'string') return undefined
  if (line === undefined) return { kind, name, message }
  if (typeof line !== 'number' || !Number.isInteger(line) || line < 1) return undefined
  return { kind, name, message, line }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
