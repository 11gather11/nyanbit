import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { renderToString } from 'react-dom/server'

import { App } from '../src/App'
import { lessonMarkdownPath, lessons } from '../src/lesson/catalog'
import { lessonMarkdown } from '../src/lesson/markdown'
import { routeHead, staticPages, type Head } from '../src/routes'

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')
const template = await readFile(join(dist, 'index.html'), 'utf8')

for (const marker of ['<!--app-html-->', '<!--app-head-->', '<html lang="ja">']) {
  if (!template.includes(marker)) throw new Error(`dist/index.html is missing ${marker}`)
}

for (const page of staticPages()) {
  const path = page.file === '404.html' ? '/404' : `/${page.file.replace(/index\.html$/, '')}`
  const body = renderToString(<App initialPath={path} />)
  await write(page.file, fillTemplate(routeHead(page.route), body))
}

for (const lesson of lessons) {
  await write(lessonMarkdownPath(lesson).slice(1), lessonMarkdown(lesson))
}

function fillTemplate(head: Head, body: string): string {
  return template
    .replace('<html lang="ja">', `<html lang="${head.lang}">`)
    .replace('<!--app-head-->', () =>
      renderToString(
        <>
          <title>{head.title}</title>
          <meta name="description" content={head.description} />
        </>,
      ),
    )
    .replace('<!--app-html-->', () => body)
}

async function write(file: string, content: string): Promise<void> {
  const target = join(dist, file)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, content)
  console.log(`prerendered ${file}`)
}
