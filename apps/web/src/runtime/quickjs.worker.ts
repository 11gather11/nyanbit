import variant from '@jitl/quickjs-wasmfile-release-sync'
import {
  newQuickJSWASMModuleFromVariant,
  newVariant,
  type QuickJSContext,
  type QuickJSHandle,
} from 'quickjs-emscripten-core'
import { transform } from 'sucrase'

import { stackLine, transformDiagnostic } from './diagnostics'
import type { Diagnostic } from './protocol'
import { serve } from './serve'

// Learner code runs inside QuickJS, compiled to WebAssembly. Its only way out is `emit`, which
// takes a stream number and a string; it never sees this worker's globals, network or storage.
const prelude = `(() => {
  const emit = globalThis.__emit
  delete globalThis.__emit
  const show = (value, depth, seen) => {
    if (typeof value === 'string') return depth === 0 ? value : JSON.stringify(value)
    if (typeof value === 'function') return '[Function ' + (value.name || '(anonymous)') + ']'
    if (typeof value === 'bigint') return value + 'n'
    if (typeof value === 'symbol') return value.toString()
    if (value === null || typeof value !== 'object') return String(value)
    if (value instanceof Error) return value.name + ': ' + value.message
    if (seen.includes(value)) return '[Circular]'
    if (depth > 2) return Array.isArray(value) ? '[Array]' : '[Object]'
    const inner = seen.concat([value])
    if (Array.isArray(value)) {
      return value.length === 0 ? '[]' : '[ ' + value.map((v) => show(v, depth + 1, inner)).join(', ') + ' ]'
    }
    const keys = Object.keys(value)
    return keys.length === 0
      ? '{}'
      : '{ ' + keys.map((k) => k + ': ' + show(value[k], depth + 1, inner)).join(', ') + ' }'
  }
  const line = (stream) => (...values) => emit(stream, values.map((v) => show(v, 0, [])).join(' ') + '\\n')
  globalThis.console = { log: line(0), info: line(0), debug: line(0), warn: line(1), error: line(1) }
})()`

serve(async ({ module, language, source }, write) => {
  const engine = await newQuickJSWASMModuleFromVariant(newVariant(variant, { wasmModule: module }))
  const vm = engine.newContext()
  vm.runtime.setMemoryLimit(16 * 1024 * 1024)
  vm.runtime.setMaxStackSize(512 * 1024)
  const emit = vm.newFunction('emit', (stream, text) => {
    write(vm.getNumber(stream) === 1 ? 'stderr' : 'stdout', vm.getString(text))
  })
  vm.setProp(vm.global, '__emit', emit)
  emit.dispose()
  vm.unwrapResult(vm.evalCode(prelude, 'prelude.js')).dispose()

  const file = language === 'ts' ? 'main.ts' : 'main.js'
  return () => {
    let code = source
    if (language === 'ts') {
      // Sucrase removes types and keeps every line where it was, so errors point at the
      // learner's lines. It does not check types.
      try {
        code = transform(source, { transforms: ['typescript'], disableESTransforms: true }).code
      } catch (error) {
        return transformDiagnostic(error)
      }
    }
    const result = vm.evalCode(code, file, { type: 'global' })
    if (result.error) return diagnose(vm, result.error, file)
    result.value.dispose()
    // Promise callbacks run after the script, until none are left. A loop of them ends by timeout.
    for (;;) {
      const jobs = vm.runtime.executePendingJobs()
      if (jobs.error) return diagnose(jobs.error.context, jobs.error, file)
      if (jobs.value === 0) return undefined
    }
  }
})

function diagnose(vm: QuickJSContext, error: QuickJSHandle, file: string): Diagnostic {
  const read = (key: string) => {
    const handle = vm.getProp(error, key)
    const value = vm.typeof(handle) === 'string' ? vm.getString(handle) : undefined
    handle.dispose()
    return value
  }
  const isError = vm.typeof(error) === 'object' && read('name') !== undefined
  const name = isError ? (read('name') ?? 'Error') : 'Uncaught'
  const message = isError ? (read('message') ?? '') : String(vm.dump(error))
  const line = stackLine(isError ? (read('stack') ?? '') : '', file)
  error.dispose()
  return {
    kind: name === 'SyntaxError' ? 'syntax' : 'runtime',
    name,
    message,
    ...(line ? { line } : {}),
  }
}
