import type { CodeLanguage } from '../lesson/practice'
import {
  engineOf,
  limits as defaultLimits,
  readWorkerMessage,
  type Chunk,
  type Diagnostic,
  type Engine,
  type Limits,
  type WorkerRequest,
} from './protocol'

export type Program = { readonly language: CodeLanguage; readonly source: string }

export type RunOutcome =
  | { readonly status: 'ok' }
  | { readonly status: 'error'; readonly diagnostic: Diagnostic }
  | { readonly status: 'timeout' | 'stopped' | 'superseded' | 'outputLimit' }
  | { readonly status: 'invalid'; readonly reason: 'tooLong' | 'control' }
  // The engine could not be downloaded, did not start in time, or broke.
  | { readonly status: 'unavailable'; readonly reason: 'load' | 'boot' | 'crash' }

export type RunStatus = RunOutcome['status']
export type RunResult = RunOutcome & { readonly output: readonly Chunk[] }

export type RunPhase = 'loading' | 'running'

export type RunEvents = {
  readonly onPhase?: (phase: RunPhase) => void
  readonly onOutput?: (chunk: Chunk) => void
}

// The part of a dedicated Worker the runner uses, so tests can stand in for one.
export type WorkerLike = {
  postMessage(message: WorkerRequest): void
  terminate(): void
}

export type WorkerEvents = {
  readonly message: (data: unknown) => void
  // The worker failed to load, threw outside the program, or sent something unreadable.
  readonly broken: () => void
}

export type RuntimeHost = {
  // Resolves to a compiled engine. Each run gets a fresh instance, so nothing a program
  // leaves behind reaches the next one.
  readonly load: (engine: Engine, signal: AbortSignal) => Promise<WebAssembly.Module>
  readonly spawn: (engine: Engine, events: WorkerEvents) => WorkerLike
}

export type Runner = {
  // Starting a run ends the one before it as `superseded`.
  readonly run: (program: Program, events?: RunEvents) => Promise<RunResult>
  readonly stop: () => void
}

export function createRunner(
  host: () => Promise<RuntimeHost>,
  limits: Limits = defaultLimits,
): Runner {
  let cancel: ((status: 'stopped' | 'superseded') => void) | undefined

  const run = (program: Program, events: RunEvents = {}): Promise<RunResult> => {
    cancel?.('superseded')
    const invalid = validate(program.source, limits)
    if (invalid) return Promise.resolve({ status: 'invalid', reason: invalid, output: [] })

    return new Promise((resolve) => {
      const output: Chunk[] = []
      let written = 0
      let writes = 0
      let worker: WorkerLike | undefined
      let started = false
      let timer: ReturnType<typeof setTimeout> | undefined
      const loading = new AbortController()

      const finish = (outcome: RunOutcome) => {
        if (cancel !== stopWith) return
        cancel = undefined
        clearTimeout(timer)
        loading.abort()
        worker?.terminate()
        resolve({ ...outcome, output })
      }
      const stopWith = (status: 'stopped' | 'superseded') => finish({ status })
      cancel = stopWith
      const live = () => cancel === stopWith
      const wait = (ms: number, outcome: RunOutcome) => {
        clearTimeout(timer)
        timer = setTimeout(() => finish(outcome), ms)
      }

      const append = (chunk: Chunk) => {
        written += chunk.text.length
        writes += 1
        // The worker counts too; this holds even if it does not.
        if (written > limits.outputChars || writes > limits.outputWrites) {
          finish({ status: 'outputLimit' })
          return
        }
        const last = output.at(-1)
        if (last?.stream === chunk.stream)
          output[output.length - 1] = { ...last, text: last.text + chunk.text }
        else output.push(chunk)
        events.onOutput?.(chunk)
      }

      const engine = engineOf[program.language]
      events.onPhase?.('loading')
      wait(limits.loadMs, { status: 'unavailable', reason: 'load' })
      void (async () => {
        let runtime: RuntimeHost
        let module: WebAssembly.Module
        try {
          runtime = await host()
          module = await runtime.load(engine, loading.signal)
        } catch {
          finish({ status: 'unavailable', reason: 'load' })
          return
        }
        if (!live()) return
        const broken = () => finish({ status: 'unavailable', reason: started ? 'crash' : 'boot' })
        const message = (data: unknown) => {
          if (!live()) return
          const received = readWorkerMessage(data)
          if (!received) return broken()
          switch (received.type) {
            case 'start':
              started = true
              events.onPhase?.('running')
              wait(limits.runMs, { status: 'timeout' })
              return
            case 'output':
              return started ? append(received.chunk) : broken()
            case 'done':
              if (!started) return broken()
              return finish(
                received.diagnostic
                  ? { status: 'error', diagnostic: received.diagnostic }
                  : { status: 'ok' },
              )
            case 'outputLimit':
              return finish({ status: 'outputLimit' })
            case 'fail':
              return broken()
          }
        }
        try {
          worker = runtime.spawn(engine, { message, broken: () => live() && broken() })
        } catch {
          finish({ status: 'unavailable', reason: 'boot' })
          return
        }
        wait(limits.bootMs, { status: 'unavailable', reason: 'boot' })
        worker.postMessage({
          module,
          language: program.language,
          source: program.source,
          outputChars: limits.outputChars,
          outputWrites: limits.outputWrites,
        })
      })()
    })
  }

  return { run, stop: () => cancel?.('stopped') }
}

function validate(source: string, limits: Limits): 'tooLong' | 'control' | undefined {
  if (source.length > limits.sourceChars) return 'tooLong'
  // A NUL ends a C string early inside both engines, so the program they saw would differ.
  if (source.includes('\0')) return 'control'
  return undefined
}

/** The page's runner. Engines and workers are fetched on its first run, never before. */
export function browserRunner(): Runner {
  return createRunner(() => import('./engines').then((engines) => engines.browserHost))
}
