import { readFileSync } from 'node:fs'

import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { zipSync } from 'fflate'
import { defineConfig } from 'vite-plus'

const files = ['見本/持ち物.txt', '練習/相談.txt', 'ユイさん役.txt']
const name = 'part-1.zip'

function practiceKit() {
  const entries = files.map((file) => [
    'Nyanbit-第1部/' + file,
    readFileSync(new URL('../../docs/curriculum/part-1/' + file, import.meta.url)),
  ])
  return zipSync(Object.fromEntries(entries), { mtime: new Date(2026, 0, 1) })
}

export default defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  plugins: process.env.VITEST
    ? []
    : [
        cloudflare({
          viteEnvironment: { name: 'ssr' },
          remoteBindings: false,
          config(config) {
            if (mode !== 'deploy') config.ai = undefined
          },
        }),
        tanstackStart({
          router: { generatedRouteTree: './.tanstack/routeTree.gen.ts', routeTreeFileHeader: [] },
        }),
        react(),
        tailwindcss(),
        {
          name: 'practice-kit',
          configureServer(server) {
            server.middlewares.use('/' + name, (_request, response) => {
              response.setHeader('Content-Type', 'application/zip')
              response.end(practiceKit())
            })
          },
          generateBundle() {
            if (this.environment.name !== 'client') return
            this.emitFile({ type: 'asset', fileName: name, source: practiceKit() })
          },
        },
      ],
  test: { include: ['src/**/*.test.ts', 'worker/**/*.test.ts'] },
}))
