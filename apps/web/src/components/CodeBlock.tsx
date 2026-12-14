import type { LineStatus } from '../lesson/progress'
import { CodeLine } from './Rich'

// Line numbers and marks are drawn by CSS and the screen-reader labels cannot be selected,
// so copying the code copies only the code.
export function CodeBlock({
  lines,
  statuses,
  lineLabel,
  className,
}: {
  readonly lines: readonly string[]
  readonly statuses?: readonly LineStatus[]
  readonly lineLabel: (line: number, status: LineStatus) => string
  readonly className?: string
}) {
  return (
    <pre className={className ? `code ${className}` : 'code'}>
      {lines.map((line, i) => {
        const status = statuses?.[i] ?? 'waiting'
        return (
          <span key={i} className={`code-line ${status}`}>
            <span className="code-gutter" aria-hidden="true" data-line={i + 1} />
            <span className="sr-only">{lineLabel(i + 1, status)}</span>
            <code>
              <CodeLine code={line} />
            </code>
          </span>
        )
      })}
    </pre>
  )
}
