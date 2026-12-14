import quickjsUrl from '@jitl/quickjs-wasmfile-release-sync/wasm?url'
import pythonUrl from 'virtual:nyanbit/python-wasm'

import type { Engine } from './protocol'
import type { RuntimeHost, WorkerEvents, WorkerLike } from './runner'

// Loaded only when the learner first presses Run, so no other page fetches an engine.

type Entry = {
  readonly module: Promise<WebAssembly.Module>
  readonly controller: AbortController
  waiting: number
  settled: boolean
}

// Compiled once per page load. A Module is code only: every run instantiates it afresh with
// its own memory, so a program's variables never reach the next run.
const compiled = new Map<Engine, Entry>()

function load(engine: Engine, signal: AbortSignal): Promise<WebAssembly.Module> {
  let entry = compiled.get(engine)
  if (!entry) {
    const controller = new AbortController()
    const created: Entry = {
      module: compile(engine, controller.signal),
      controller,
      waiting: 0,
      settled: false,
    }
    created.module.then(
      () => (created.settled = true),
      () => {
        created.settled = true
        if (compiled.get(engine) === created) compiled.delete(engine)
      },
    )
    compiled.set(engine, created)
    entry = created
  }
  const current = entry
  current.waiting += 1
  signal.addEventListener(
    'abort',
    () => {
      current.waiting -= 1
      // Nobody waits any more, as after Stop: stop downloading, and start over next time.
      if (current.waiting === 0 && !current.settled) {
        current.controller.abort()
        if (compiled.get(engine) === current) compiled.delete(engine)
      }
    },
    { once: true },
  )
  return current.module
}

async function compile(engine: Engine, signal: AbortSignal): Promise<WebAssembly.Module> {
  const response = await fetch(engine === 'python' ? pythonUrl : quickjsUrl, { signal })
  if (!response.ok || !response.body) throw new Error(`${engine}: HTTP ${response.status}`)
  // The Python engine is stored gzipped so that it fits the static host's file size limit.
  const body =
    engine === 'python' ? response.body.pipeThrough(new DecompressionStream('gzip')) : response.body
  return WebAssembly.compileStreaming(
    new Response(body, { headers: { 'Content-Type': 'application/wasm' } }),
  )
}

function spawn(engine: Engine, events: WorkerEvents): WorkerLike {
  const worker =
    engine === 'python'
      ? new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' })
      : new Worker(new URL('./quickjs.worker.ts', import.meta.url), { type: 'module' })
  worker.onmessage = ({ data }: MessageEvent<unknown>) => events.message(data)
  worker.onerror = worker.onmessageerror = () => events.broken()
  return worker
}

export const browserHost: RuntimeHost = { load, spawn }
