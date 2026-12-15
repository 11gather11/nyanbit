import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { renderToString } from 'react-dom/server'
import { build } from 'vite'

import { FirstJob } from '../src/first-job/FirstJob'
import recordings from '../src/first-job/recordings.json'
import { escapeHtml } from '../src/lib/portable'
import { routeHead } from '../src/routes'

const web = new URL('../', import.meta.url)
const assets = await build({
  configFile: false,
  root: fileURLToPath(web),
  publicDir: false,
  build: {
    write: false,
    cssCodeSplit: false,
    rolldownOptions: {
      input: fileURLToPath(new URL('src/first-job/standalone.tsx', web)),
      output: { format: 'iife', codeSplitting: false },
    },
  },
})
if (Array.isArray(assets) || !('output' in assets))
  throw new Error('Expected a single standalone build')
const js = assets.output.find((file) => file.type === 'chunk')
const sheet = assets.output.find((file) => file.type === 'asset' && file.fileName.endsWith('.css'))
if (!js || !sheet || sheet.type !== 'asset' || assets.output.length !== 2)
  throw new Error('Expected exactly one script and one stylesheet')
const code = js.code.replaceAll(/<\/script/gi, '<\\/script')
const hash = createHash('sha256').update(code).digest('base64')
const credits = await Promise.all(
  [
    '../../LICENSE',
    'node_modules/react/LICENSE',
    'node_modules/react-dom/LICENSE',
    'node_modules/lucide-react/LICENSE',
  ].map((file) => readFile(new URL(file, web), 'utf8')),
)
const voice = await Promise.all(
  Object.values(recordings).map(async ({ file }) => {
    if (!/^[a-z0-9-]+\.mp3$/.test(file)) throw new Error('Invalid narration filename')
    const data = await readFile(new URL(`public/first-job/${file}`, web))
    return `<template id="voice-${file}">data:audio/mpeg;base64,${data.toString('base64')}</template>`
  }),
)
for (const locale of ['ja', 'en'] as const) {
  const head = routeHead({ kind: 'first', locale })
  const folder = new URL(`dist/${locale}/`, web)
  const html = `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data:; media-src data:; base-uri 'none'; form-action 'none'">
<meta name="description" content="${escapeHtml(head.description)}">
<title>${escapeHtml(head.title)}</title>
<style>body{margin:0}${sheet.source}</style>
</head>
<body>
<noscript><p lang="${locale}">${locale === 'ja' ? '絵が動かないときは、このファイルをブラウザで開いてください。' : 'Open this file in a browser with JavaScript turned on to play.'}</p></noscript>
<div id="job">${renderToString(<FirstJob locale={locale} offline />)}</div>
${locale === 'ja' ? voice.join('\n') : ''}
<template>Nyanbit © 11gather11 · Lessons under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/)
${locale === 'ja' ? 'Japanese narration synthesized with Kokoro-82M · jf_alpha (https://huggingface.co/hexgrad/Kokoro-82M)' : ''}
${escapeHtml([...new Set(credits)].join('\n'))}</template>
<script>${code}</script>
</body>
</html>`
  await mkdir(folder, { recursive: true })
  await writeFile(new URL('Nyanbit.html', folder), html)
  console.log(`dist/${locale}/Nyanbit.html`)
}
