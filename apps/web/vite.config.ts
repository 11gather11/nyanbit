import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite-plus'

import { lessons, lessonMarkdownPath } from './src/lesson/catalog'
import { lessonMarkdown } from './src/lesson/markdown'
export default defineConfig({
  plugins: [
    tailwindcss(),
    {
      name: 'lesson-markdown',
      configureServer(server) {
        for (const lesson of lessons) {
          server.middlewares.use(lessonMarkdownPath(lesson), (_req, res) => {
            res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
            res.end(lessonMarkdown(lesson))
          })
        }
      },
    },
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['src/**/*.test.{ts,tsx}'] },
})
