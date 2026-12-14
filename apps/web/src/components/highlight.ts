import type { CodeLanguage } from '../lesson/practice'

// Named after the classes that colour them: tok-kw, tok-str, tok-num, tok-com.
export type TokenKind = 'plain' | 'kw' | 'str' | 'num' | 'com'
export type Token = { readonly kind: TokenKind; readonly text: string }

const keywords: Readonly<Record<CodeLanguage, ReadonlySet<string>>> = {
  js: new Set(
    'let const var if else for while do return function true false null undefined new of in break continue class typeof'.split(
      ' ',
    ),
  ),
  ts: new Set(
    'let const var if else for while do return function true false null undefined new of in break continue class typeof type interface number string boolean'.split(
      ' ',
    ),
  ),
  python: new Set(
    'def if elif else for while in return True False None and or not import from as class pass break continue print range len'.split(
      ' ',
    ),
  ),
}

// Lexing is shallow on purpose: an unfinished '…' or "…" stops at the end of its line, so a typo
// colours one line rather than the rest of the program.
const jsLike =
  /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?|`(?:[^`\\]|\\[^])*`?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g
const patterns: Readonly<Record<CodeLanguage, RegExp>> = {
  js: jsLike,
  ts: jsLike,
  python:
    /(#[^\n]*)|([fF]?(?:"(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?))|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g,
}

/** Splits `code` into coloured pieces whose texts join back to exactly `code`. */
export function highlight(code: string, language: CodeLanguage): readonly Token[] {
  const tokens: Token[] = []
  const push = (kind: TokenKind, text: string) => {
    const last = tokens.at(-1)
    if (last && last.kind === kind) tokens[tokens.length - 1] = { kind, text: last.text + text }
    else if (text) tokens.push({ kind, text })
  }
  let at = 0
  for (const match of code.matchAll(patterns[language])) {
    const [text, comment, string, number, word] = match
    push('plain', code.slice(at, match.index))
    at = match.index + text.length
    if (comment !== undefined) push('com', text)
    else if (string !== undefined) push('str', text)
    else if (number !== undefined) push('num', text)
    else push(word !== undefined && keywords[language].has(word) ? 'kw' : 'plain', text)
  }
  push('plain', code.slice(at))
  return tokens
}

/** The whitespace a new line after `before` should start with: the same as the line it ends. */
export function carriedIndent(before: string): string {
  const line = before.slice(before.lastIndexOf('\n') + 1)
  return /^[ \t]*/.exec(line)?.[0] ?? ''
}
