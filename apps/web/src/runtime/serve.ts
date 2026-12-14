import type { Chunk, Diagnostic, WorkerMessage, WorkerRequest } from './protocol'

export type Write = (stream: Chunk['stream'], text: string) => void

// Boots the engine (its failure is the engine's fault), then returns the step that runs the
// learner's program and reports its error, if any.
export type Prepare = (
  request: WorkerRequest,
  write: Write,
) => Promise<() => Diagnostic | undefined>

/** Runs exactly one program in this worker. The page terminates the worker afterwards. */
export function serve(prepare: Prepare): void {
  const post = (message: WorkerMessage) => self.postMessage(message)
  self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
    self.onmessage = null
    let chars = data.outputChars
    let writes = data.outputWrites
    let full = false
    const write: Write = (stream, text) => {
      if (full || text === '') return
      chars -= text.length
      writes -= 1
      if (chars < 0 || writes < 0) {
        full = true
        post({ type: 'outputLimit' })
        return
      }
      post({ type: 'output', chunk: { stream, text } })
    }

    let execute: () => Diagnostic | undefined
    try {
      if (!(data.module instanceof WebAssembly.Module)) throw new TypeError('No engine')
      execute = await prepare(data, write)
    } catch {
      post({ type: 'fail' })
      return
    }
    post({ type: 'start' })
    let diagnostic: Diagnostic | undefined
    try {
      diagnostic = execute()
    } catch (error) {
      // A trap inside the engine, such as running out of its memory mid-instruction.
      diagnostic = {
        kind: 'runtime',
        name: error instanceof Error ? error.name : 'Error',
        message: error instanceof Error ? error.message : String(error),
      }
    }
    post(diagnostic ? { type: 'done', diagnostic } : { type: 'done' })
  }
}
