import { ConsoleStdout, File, OpenFile, WASI } from '@bjorn3/browser_wasi_shim'

import { pythonDiagnostic } from './diagnostics'
import { serve } from './serve'

// CPython built for WASI, with its standard library inside the module. It gets an empty stdin,
// two output streams and the program as `-c`: no environment, no host files, no browser bridge.
serve(async ({ module, source }, write) => {
  const out = new TextDecoder()
  const err = new TextDecoder()
  let stderr = ''
  const toErr = (text: string) => {
    // The traceback is read afterwards for the error's name and line; the tail is enough.
    stderr = (stderr + text).slice(-4000)
    write('stderr', text)
  }
  const wasi = new WASI(
    ['python', '-I', '-B', '-S', '-u', '-c', source],
    [],
    [
      new OpenFile(new File([], { readonly: true })),
      new ConsoleStdout((bytes) => write('stdout', out.decode(bytes, { stream: true }))),
      new ConsoleStdout((bytes) => toErr(err.decode(bytes, { stream: true }))),
    ],
    { debug: false },
  )
  // browser_wasi_shim 0.4.2 sizes argv in UTF-16 units but writes UTF-8 bytes.
  // Each argument also needs its terminating NUL.
  const encoder = new TextEncoder()
  const argvBytes = wasi.args.reduce((size, arg) => size + encoder.encode(arg).byteLength + 1, 0)
  wasi.wasiImport['args_sizes_get'] = (argc: number, size: number) => {
    const view = new DataView(wasi.inst.exports.memory.buffer)
    view.setUint32(argc, wasi.args.length, true)
    view.setUint32(size, argvBytes, true)
    return 0
  }
  const instance = new WebAssembly.Instance(module, { wasi_snapshot_preview1: wasi.wasiImport })
  const { memory, _start } = instance.exports
  if (!(memory instanceof WebAssembly.Memory) || typeof _start !== 'function')
    throw new TypeError('Not a WASI command')

  return () => {
    const code = wasi.start({ exports: { memory, _start: () => _start() } })
    write('stdout', out.decode())
    toErr(err.decode())
    return code === 0 ? undefined : pythonDiagnostic(stderr, code)
  }
})
