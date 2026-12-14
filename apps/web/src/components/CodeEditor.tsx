import { useRef, type KeyboardEvent } from 'react'

import type { CodeLanguage } from '../lesson/practice'
import { carriedIndent, highlight } from './highlight'

// A plain textarea with line numbers beside it. Tab keeps moving focus, so keyboard users are
// never trapped; indentation is typed with spaces, and Enter keeps the current line's.
// The colours are painted underneath: the textarea stays the editor, so typing, IME, selection,
// copying and undo are the browser's own.
export function CodeEditor({
  id,
  value,
  language,
  onChange,
  errorLine,
  describedBy,
}: {
  readonly id: string
  readonly value: string
  readonly language: CodeLanguage
  readonly onChange: (value: string) => void
  // 1-based; marked in the gutter when the shown error belongs to this text.
  readonly errorLine: number | undefined
  readonly describedBy: string
}) {
  const gutter = useRef<HTMLDivElement>(null)
  const paint = useRef<HTMLElement>(null)
  const count = value.split('\n').length

  const keepIndent = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    if (event.shiftKey || event.altKey || event.metaKey || event.ctrlKey) return
    const field = event.currentTarget
    const indent = carriedIndent(field.value.slice(0, field.selectionStart))
    if (!indent) return
    event.preventDefault()
    // insertText goes into the browser's undo history; setting the value directly would not.
    if (!document.execCommand('insertText', false, '\n' + indent)) {
      field.setRangeText('\n' + indent, field.selectionStart, field.selectionEnd, 'end')
      onChange(field.value)
    }
  }

  return (
    <div className="editor">
      <div className="editor-gutter" aria-hidden="true">
        <div ref={gutter}>
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className={i + 1 === errorLine ? 'error' : undefined}>
              {i + 1}
            </span>
          ))}
        </div>
      </div>
      <div className="editor-field">
        <pre className="editor-paint" aria-hidden="true">
          <code ref={paint}>
            {highlight(value, language).map((token, i) =>
              token.kind === 'plain' ? (
                token.text
              ) : (
                <span key={i} className={`tok-${token.kind}`}>
                  {token.text}
                </span>
              ),
            )}
            {'\n'}
          </code>
        </pre>
        <textarea
          id={id}
          value={value}
          rows={Math.min(Math.max(count + 1, 6), 18)}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={keepIndent}
          onScroll={(event) => {
            // Moved rather than scrolled: a scroll box stops short when the textarea has
            // scrollbars and the copy underneath does not.
            const { scrollTop, scrollLeft } = event.currentTarget
            if (gutter.current) gutter.current.style.transform = `translateY(${-scrollTop}px)`
            if (paint.current)
              paint.current.style.transform = `translate(${-scrollLeft}px, ${-scrollTop}px)`
          }}
        />
      </div>
    </div>
  )
}
