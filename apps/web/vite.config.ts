import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite-plus'

import { runtimeAssets } from './scripts/runtime-assets'
import { faceIconSvg } from './src/components/pixelCat'
import { markdownPages } from './src/lesson/markdown'
export default defineConfig({
  define: {
    __NYANBIT_TEMPLATE_LICENSE__: JSON.stringify(
      readFileSync(new URL('../../LICENSE', import.meta.url), 'utf8'),
    ),
  },
  plugins: [
    tailwindcss(),
    runtimeAssets(),
    {
      name: 'pixel-cat-favicon',
      transformIndexHtml(html) {
        const href = `data:image/svg+xml,${encodeURIComponent(faceIconSvg())}`
        return html.replace('<!--favicon-->', `<link rel="icon" href="${href}" />`)
      },
    },
    {
      name: 'lesson-markdown',
      configureServer(server) {
        for (const page of markdownPages()) {
          server.middlewares.use(page.path, (_req, res) => {
            res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
            res.end(page.text())
          })
        }
      },
    },
  ],
  // Each runner worker is one file: its policy allows no script beyond itself.
  worker: { format: 'es', rolldownOptions: { output: { codeSplitting: false } } },
  // The dev server's dependency scan does not follow workers; without this the first Run
  // discovers these, and the dev server reloads the page mid-run.
  optimizeDeps: {
    include: [
      '@bjorn3/browser_wasi_shim',
      '@jitl/quickjs-wasmfile-release-sync',
      'quickjs-emscripten-core',
      'sucrase',
    ],
  },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
