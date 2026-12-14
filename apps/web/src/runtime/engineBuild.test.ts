import { describe, expect, it } from 'vite-plus/test'

import { limitMemory, pythonEngine } from '../../scripts/runtime-assets'

const header = [0, 97, 115, 109, 1, 0, 0, 0]
// A type section, then a memory section of 160 pages with no maximum.
const unlimited = Buffer.from([...header, 1, 1, 0, 5, 4, 1, 0, 160, 1])

describe('building the Python engine', () => {
  it('gives the memory a 64 MiB maximum, and the result is still a valid module', () => {
    const limited = limitMemory(unlimited)
    expect([...limited.subarray(11)]).toEqual([5, 6, 1, 1, 160, 1, 128, 8])
    expect(WebAssembly.validate(new Uint8Array(limited))).toBe(true)
  })

  it('stops the build for any other memory layout or any other python.wasm', () => {
    expect(() => limitMemory(Buffer.from([...header, 5, 4, 1, 0, 128, 1]))).toThrow(
      /memory section/,
    )
    expect(() => limitMemory(Buffer.from(header))).toThrow(/no memory section/)
    expect(() => pythonEngine(unlimited)).toThrow(/Unexpected python\.wasm/)
  })
})
