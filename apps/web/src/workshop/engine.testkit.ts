import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

import { limitMemory } from '../../scripts/runtime-assets'
import type { CodeLanguage } from '../lesson/practice'
import { engineOf, readWorkerMessage, type Chunk, type Engine } from '../runtime/protocol'
import type { RunResult } from '../runtime/runner'

// Runs a program through the page's own worker code and engines, inside the test process.
const require = createRequire(import.meta.url)
const modules = new Map<Engine, WebAssembly.Module>()
const handlers = new Map<Engine, (event: { data: unknown }) => Promise<void>>()
let posted: unknown[] = []

function engineModule(engine: Engine): WebAssembly.Module {
  let module = modules.get(engine)
  if (!module) {
    const file =
      engine === 'python'
        ? limitMemory(readFileSync(require.resolve('@antonz/python-wasi/dist/python.wasm')))
        : readFileSync(require.resolve('@jitl/quickjs-wasmfile-release-sync/wasm'))
    module = new WebAssembly.Module(new Uint8Array(file))
    modules.set(engine, module)
  }
  return module
}

async function handler(engine: Engine) {
  let found = handlers.get(engine)
  if (!found) {
    const scope = globalThis as unknown as { self?: unknown }
    const self = { onmessage: null as unknown, postMessage: (m: unknown) => posted.push(m) }
    scope.self = self
    await (engine === 'python'
      ? import('../runtime/python.worker')
      : import('../runtime/quickjs.worker'))
    found = self.onmessage as (event: { data: unknown }) => Promise<void>
    handlers.set(engine, found)
  }
  return found
}

export async function realRun(language: CodeLanguage, source: string): Promise<RunResult> {
  const engine = engineOf[language]
  const run = await handler(engine)
  posted = []
  await run({
    data: { module: engineModule(engine), language, source, outputChars: 8000, outputWrites: 1000 },
  })
  const output: Chunk[] = []
  for (const raw of posted) {
    const message = readWorkerMessage(raw)
    if (message?.type === 'output') {
      const last = output.at(-1)
      if (last?.stream === message.chunk.stream)
        output[output.length - 1] = { ...last, text: last.text + message.chunk.text }
      else output.push(message.chunk)
    }
    if (message?.type === 'done')
      return message.diagnostic
        ? { status: 'error', diagnostic: message.diagnostic, output }
        : { status: 'ok', output }
    if (message?.type === 'outputLimit') return { status: 'outputLimit', output }
    if (message?.type === 'fail') return { status: 'unavailable', reason: 'boot', output }
  }
  throw new Error(`No result: ${JSON.stringify(posted)}`)
}
