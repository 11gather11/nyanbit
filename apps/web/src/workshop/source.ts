import type { CodeLanguage } from '../lesson/practice'

const strings = /"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?/u
const js = /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|`(?:\\[\s\S]|[^`\\])*`?/u
const python = /#[^\n]*|"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)/u

export function codeOnly(source: string, language: CodeLanguage) {
  const skip = language === 'python' ? python : js
  const parts = new RegExp(skip.source + '|' + strings.source, 'gu')
  return source.replace(parts, (text) => text.replace(/[^\n]/g, ' '))
}
