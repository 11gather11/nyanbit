import { parseInline } from '../lesson/inline'

export function Rich({ text }: { readonly text: string }) {
  return parseInline(text).map((part, i) => {
    switch (part.kind) {
      case 'code':
        return <code key={i}>{part.text}</code>
      case 'strong':
        return <strong key={i}>{part.text}</strong>
      case 'text':
        return part.text
    }
  })
}

export function CodeLine({ code }: { readonly code: string }) {
  return code.split(/("[^"]*"|\blet\b)/).map((part, i) => {
    if (part === 'let')
      return (
        <span key={i} className="tok-kw">
          {part}
        </span>
      )
    if (part.startsWith('"'))
      return (
        <span key={i} className="tok-str">
          {part}
        </span>
      )
    return part
  })
}
