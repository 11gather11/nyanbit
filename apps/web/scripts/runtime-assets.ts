import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

import type { Connect, Plugin, ResolvedConfig } from 'vite-plus'

const virtualId = 'virtual:nyanbit/python-wasm'
const resolvedId = `\0${virtualId}`

// The one CPython build this site was tested with. A different file may lay out memory
// differently, so the build stops instead of patching it blindly.
const pythonSha256 = 'e5dc5a398b07b54ea8fdb503bf68fb583d533f10ec3f930963e02b9505f7a763'
// Its memory section: one memory, no maximum, 160 pages (10 MiB) to start.
const pythonMemory = Buffer.from([1, 0, 160, 1])
// The same memory with a maximum of 1024 pages, so a program gets MemoryError at 64 MiB.
const limitedMemory = Buffer.from([1, 1, 160, 1, 128, 8])

// Workers run learner programs inside WebAssembly and need nothing from the network.
export const workerPolicy =
  "default-src 'none'; script-src 'wasm-unsafe-eval'; connect-src 'none'; worker-src 'none'"

/** Patches and compresses the pinned CPython build. Throws if it is not that build. */
export function pythonEngine(wasm: Buffer): Buffer {
  const sha = createHash('sha256').update(wasm).digest('hex')
  if (sha !== pythonSha256) throw new Error(`Unexpected python.wasm (sha256 ${sha})`)
  return gzipSync(limitMemory(wasm), { level: 9 })
}

/** Gives the module's only memory a maximum. Throws unless the memory section is the expected one. */
export function limitMemory(wasm: Buffer): Buffer {
  let pos = 8
  while (pos < wasm.length) {
    const section = wasm[pos++]
    let size = 0
    let shift = 0
    let byte: number
    do {
      byte = wasm[pos++] ?? 0
      size |= (byte & 127) << shift
      shift += 7
    } while (byte & 128)
    if (section === 5) {
      if (!wasm.subarray(pos, pos + size).equals(pythonMemory))
        throw new Error('python.wasm memory section changed')
      // The section is 4 bytes, so its size took exactly one byte before `pos`.
      return Buffer.concat([
        wasm.subarray(0, pos - 1),
        Buffer.from([limitedMemory.length]),
        limitedMemory,
        wasm.subarray(pos + size),
      ])
    }
    pos += size
  }
  throw new Error('python.wasm has no memory section')
}

/**
 * Serves the code runners' engines and worker policy alike in dev, preview and the static build.
 * The Python engine is a local asset fetched only when a learner runs Python.
 */
export function runtimeAssets(): Plugin {
  let engine: { readonly bytes: Buffer; readonly file: string } | undefined
  const python = () => {
    if (!engine) {
      const require = createRequire(import.meta.url)
      const bytes = pythonEngine(
        readFileSync(require.resolve('@antonz/python-wasi/dist/python.wasm')),
      )
      const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 10)
      // Not `.gz`: static servers treat that as a precompressed copy and add Content-Encoding,
      // after which the browser would hand over already decompressed bytes.
      engine = { bytes, file: `assets/python-${hash}.wasm.gzip` }
    }
    return engine
  }
  let config: ResolvedConfig | undefined

  return {
    name: 'nyanbit-runtime-assets',
    configResolved(resolved) {
      config = resolved
    },
    resolveId: (id) => (id === virtualId ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return undefined
      return `export default ${JSON.stringify((config?.base ?? '/') + python().file)}`
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== `/${python().file}`) return next()
        res.setHeader('Content-Type', 'application/octet-stream')
        res.end(python().bytes)
      })
    },
    generateBundle(_, bundle) {
      this.emitFile({ type: 'asset', fileName: python().file, source: python().bytes })
      const workers = Object.keys(bundle).filter((file) =>
        /^assets\/(?:quickjs|python)\.worker-[\w-]+\.js$/.test(file),
      )
      if (workers.length !== 2)
        throw new Error(`Expected two runtime workers, found: ${workers.join(', ') || 'none'}`)
      this.emitFile({
        type: 'asset',
        fileName: '_headers',
        source: workers
          .map((file) => `/${file}\n  Content-Security-Policy: ${workerPolicy}\n`)
          .join(''),
      })
    },
    configurePreviewServer(server) {
      // Cloudflare reads dist/_headers; the preview server applies it the same way.
      server.middlewares.use(
        headersMiddleware(join(server.config.root, server.config.build.outDir)),
      )
    },
  }
}

function headersMiddleware(dist: string): Connect.NextHandleFunction {
  let rules: Promise<ReadonlyMap<string, readonly [string, string][]>> | undefined
  return (req, res, next) => {
    rules ??= readFile(join(dist, '_headers'), 'utf8').then(parseHeaders, () => new Map())
    void rules.then((map) => {
      for (const [name, value] of map.get(req.url?.split('?')[0] ?? '') ?? [])
        res.setHeader(name, value)
      next()
    })
  }
}

function parseHeaders(text: string): ReadonlyMap<string, readonly [string, string][]> {
  const rules = new Map<string, [string, string][]>()
  let path: string | undefined
  for (const line of text.split('\n')) {
    if (line.trim() === '') continue
    if (!line.startsWith(' ')) {
      path = line.trim()
      rules.set(path, [])
      continue
    }
    const at = line.indexOf(':')
    if (path && at > 0) rules.get(path)?.push([line.slice(0, at).trim(), line.slice(at + 1).trim()])
  }
  return rules
}
