import { useRef } from 'react'

// A plain textarea with line numbers beside it. Tab keeps moving focus, so keyboard users are
// never trapped; indentation is typed with spaces.
export function CodeEditor({
  id,
  value,
  onChange,
  errorLine,
  describedBy,
}: {
  readonly id: string
  readonly value: string
  readonly onChange: (value: string) => void
  // 1-based; marked in the gutter when the shown error belongs to this text.
  readonly errorLine: number | undefined
  readonly describedBy: string
}) {
  const gutter = useRef<HTMLDivElement>(null)
  const count = value.split('\n').length
  return (
    <div className="editor">
      <div className="editor-gutter" ref={gutter} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={i + 1 === errorLine ? 'error' : undefined}>
            {i + 1}
          </span>
        ))}
      </div>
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
        onScroll={(event) => {
          if (gutter.current) gutter.current.scrollTop = event.currentTarget.scrollTop
        }}
      />
    </div>
  )
}
