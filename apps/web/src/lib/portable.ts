export const maxPortableBytes = 64 * 1024

declare const __NYANBIT_TEMPLATE_LICENSE__: string

export function templateLicense() {
  return __NYANBIT_TEMPLATE_LICENSE__
}

export function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c,
  )
}

export function embeddedJson(json: string): string {
  return json.replace(
    /[<>&\u2028\u2029]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  )
}

export function readEmbedded(text: string, start: string) {
  const offset = text.indexOf(start)
  if (offset < 0) return undefined
  const begin = offset + start.length
  const finish = text.indexOf('</template>', begin)
  return finish < 0 ? undefined : text.slice(begin, finish)
}

export function downloadHtml(html: string, filename: string) {
  download(html, filename, 'text/html')
}

export function downloadText(content: string, filename: string) {
  download(content, filename, 'text/plain;charset=utf-8')
}

function download(content: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
