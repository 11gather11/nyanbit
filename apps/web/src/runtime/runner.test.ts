import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'

import type { Engine, Limits, WorkerRequest } from './protocol'
import { createRunner, type RunPhase, type WorkerEvents } from './runner'

const limits: Limits = {
  sourceChars: 100,
  outputChars: 20,
  outputWrites: 5,
  loadMs: 1000,
  bootMs: 500,
  runMs: 200,
}

// An empty but valid WebAssembly module stands in for an engine.
const engine = new WebAssembly.Module(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0]))

class FakeWorker {
  readonly posted: WorkerRequest[] = []
  terminated = false
  constructor(
    readonly engine: Engine,
    readonly events: WorkerEvents,
  ) {}
  postMessage(message: WorkerRequest) {
    this.posted.push(message)
  }
  terminate() {
    this.terminated = true
  }
  send(...messages: unknown[]) {
    for (const message of messages) this.events.message(message)
  }
}

function setup(load: (signal: AbortSignal) => Promise<WebAssembly.Module> = async () => engine) {
  const workers: FakeWorker[] = []
  const loads: AbortSignal[] = []
  const runner = createRunner(
    async () => ({
      load: (_engine, signal) => {
        loads.push(signal)
        return load(signal)
      },
      spawn: (kind, events) => {
        const worker = new FakeWorker(kind, events)
        workers.push(worker)
        return worker
      },
    }),
    limits,
  )
  return { runner, workers, loads }
}

const settle = () => vi.advanceTimersByTimeAsync(0)
const say = (text: string, stream = 'stdout') => ({ type: 'output', chunk: { stream, text } })

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('runner', () => {
  it('runs one program in a fresh worker and returns what it printed', async () => {
    const { runner, workers } = setup()
    const phases: RunPhase[] = []
    const result = runner.run(
      { language: 'python', source: 'print("もち")' },
      { onPhase: (phase) => phases.push(phase) },
    )
    await settle()
    const [worker] = workers
    expect(worker?.engine).toBe('python')
    expect(worker?.posted[0]).toMatchObject({ module: engine, source: 'print("もち")' })
    worker?.send({ type: 'start' }, say('もち'), say('\n'), say('!', 'stderr'), { type: 'done' })
    await expect(result).resolves.toEqual({
      status: 'ok',
      output: [
        { stream: 'stdout', text: 'もち\n' },
        { stream: 'stderr', text: '!' },
      ],
    })
    expect(phases).toEqual(['loading', 'running'])
    expect(worker?.terminated).toBe(true)
  })

  it('passes on the learner’s error with its line', async () => {
    const { runner, workers } = setup()
    const result = runner.run({ language: 'js', source: 'missing()' })
    await settle()
    const diagnostic = { kind: 'runtime', name: 'ReferenceError', message: 'x', line: 1 }
    workers[0]?.send({ type: 'start' }, { type: 'done', diagnostic })
    await expect(result).resolves.toMatchObject({ status: 'error', diagnostic })
  })

  it('stops a program that runs too long, counted from its start, and kills its worker', async () => {
    const { runner, workers } = setup()
    const result = runner.run({ language: 'js', source: 'while (true) {}' })
    await settle()
    await vi.advanceTimersByTimeAsync(400)
    workers[0]?.send({ type: 'start' }, say('loop\n'))
    await vi.advanceTimersByTimeAsync(limits.runMs)
    await expect(result).resolves.toEqual({
      status: 'timeout',
      output: [{ stream: 'stdout', text: 'loop\n' }],
    })
    expect(workers[0]?.terminated).toBe(true)
  })

  it('gives up on a worker that never starts', async () => {
    const { runner, workers } = setup()
    const result = runner.run({ language: 'ts', source: '' })
    await settle()
    await vi.advanceTimersByTimeAsync(limits.bootMs)
    await expect(result).resolves.toMatchObject({ status: 'unavailable', reason: 'boot' })
    expect(workers[0]?.terminated).toBe(true)
  })

  it('treats an engine that breaks before or after starting as unavailable', async () => {
    const { runner, workers } = setup()
    const boot = runner.run({ language: 'js', source: '' })
    await settle()
    workers[0]?.send({ type: 'fail' })
    await expect(boot).resolves.toMatchObject({ status: 'unavailable', reason: 'boot' })

    const crash = runner.run({ language: 'js', source: '' })
    await settle()
    workers[1]?.send({ type: 'start' }, { type: 'output', chunk: { stream: 'elsewhere' } })
    await expect(crash).resolves.toMatchObject({ status: 'unavailable', reason: 'crash' })
  })

  it('stops at once while the engine is still loading, and abandons the download', async () => {
    const { runner, workers, loads } = setup(() => new Promise(() => {}))
    const result = runner.run({ language: 'python', source: 'print(1)' })
    await settle()
    runner.stop()
    await expect(result).resolves.toEqual({ status: 'stopped', output: [] })
    expect(loads[0]?.aborted).toBe(true)
    expect(workers).toHaveLength(0)
  })

  it('loads the engine again after a failed download', async () => {
    let attempts = 0
    const { runner, workers } = setup(async () => {
      attempts += 1
      if (attempts === 1) throw new Error('offline')
      return engine
    })
    await expect(runner.run({ language: 'python', source: '' })).resolves.toMatchObject({
      status: 'unavailable',
      reason: 'load',
    })
    const retry = runner.run({ language: 'python', source: '' })
    await settle()
    workers[0]?.send({ type: 'start' }, { type: 'done' })
    await expect(retry).resolves.toMatchObject({ status: 'ok' })
  })

  it('ends the previous run when a new one starts and ignores anything it still sends', async () => {
    const { runner, workers } = setup()
    const first = runner.run({ language: 'js', source: 'while (true) {}' })
    await settle()
    workers[0]?.send({ type: 'start' })
    const second = runner.run({ language: 'js', source: 'console.log(7)' })
    await expect(first).resolves.toEqual({ status: 'superseded', output: [] })
    expect(workers[0]?.terminated).toBe(true)
    await settle()
    workers[0]?.send(say('stale\n'), { type: 'done' })
    workers[1]?.send({ type: 'start' }, say('7\n'), { type: 'done' })
    await expect(second).resolves.toEqual({
      status: 'ok',
      output: [{ stream: 'stdout', text: '7\n' }],
    })
  })

  it('stops at the output limit even if the worker keeps writing', async () => {
    const { runner, workers } = setup()
    const result = runner.run({ language: 'js', source: '' })
    await settle()
    workers[0]?.send({ type: 'start' }, ...Array.from({ length: 9 }, () => say('1\n')))
    await expect(result).resolves.toMatchObject({ status: 'outputLimit' })
    expect((await result).output).toEqual([{ stream: 'stdout', text: '1\n'.repeat(5) }])
  })

  it('refuses source it cannot pass on faithfully without loading anything', async () => {
    const { runner, loads } = setup()
    await expect(runner.run({ language: 'js', source: 'x'.repeat(101) })).resolves.toEqual({
      status: 'invalid',
      reason: 'tooLong',
      output: [],
    })
    await expect(runner.run({ language: 'js', source: 'a\0b' })).resolves.toMatchObject({
      reason: 'control',
    })
    expect(loads).toHaveLength(0)
  })
})
