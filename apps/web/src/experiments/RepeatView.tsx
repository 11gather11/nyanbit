import type { CSSProperties } from 'react'

import { CodeLine } from '../components/Rich'
import { traceGroups, type RepeatCode, type Scope, type TraceEvent } from './repeat'

export function RepeatBlock<A extends string>({
  label,
  afterLabel,
  steps,
  names,
  moving,
}: {
  readonly label: string
  readonly afterLabel: string
  readonly steps: readonly { readonly action: A; readonly scope: Scope }[]
  readonly names: Readonly<Record<A, string>>
  readonly moving: A
}) {
  const chips = (scope: Scope) =>
    steps
      .filter((step) => step.scope === scope)
      .map((step) => (
        <li key={step.action} className={step.action === moving ? 'moving' : undefined}>
          {names[step.action]}
        </li>
      ))
  return (
    <div className="xp-repeat">
      <section className="xp-repeat-loop" aria-label={label}>
        <p className="xp-repeat-head">
          <span aria-hidden="true">↻ </span>
          {label}
        </p>
        <ul>{chips('inside')}</ul>
      </section>
      <section className="xp-repeat-after" aria-label={afterLabel}>
        <p className="xp-repeat-head">{afterLabel}</p>
        <ul>{chips('after')}</ul>
      </section>
    </div>
  )
}

export function RepeatListing<A extends string>({
  code,
  moving,
  lineLabel,
  labelledBy,
}: {
  readonly code: RepeatCode<A>
  readonly moving: A
  readonly lineLabel: (line: number, inLoop: boolean) => string
  readonly labelledBy: string
}) {
  return (
    <pre className="code xp-loop-code" aria-labelledby={labelledBy} tabIndex={0}>
      {code.lines.map((line, i) => {
        const n = i + 1
        const inLoop = n >= code.firstLoopLine && n <= code.lastLoopLine
        const classes = ['code-line', inLoop ? 'in-loop' : 'out-loop']
        if (n === code.lineOf[moving]) classes.push('moving')
        return (
          <span key={i} className={classes.join(' ')}>
            <span className="code-gutter" aria-hidden="true" data-line={n} />
            <span className="sr-only">{lineLabel(n, inLoop)}</span>
            <code>
              <CodeLine code={line} />
            </code>
            {'\n'}
          </span>
        )
      })}
    </pre>
  )
}

export function TraceList<A extends string>({
  trace,
  names,
  round,
  afterRound,
  marked,
  labelledBy,
}: {
  readonly trace: readonly TraceEvent<A>[]
  readonly names: Readonly<Record<A, string>>
  readonly round: (round: number) => string
  readonly afterRound: string
  readonly marked: A
  readonly labelledBy: string
}) {
  let at = 0
  const step = Math.min(160, 1600 / Math.max(trace.length, 1))
  return (
    <ol className="xp-trace" aria-labelledby={labelledBy}>
      {traceGroups(trace).map((group) => (
        <li key={group.round ?? 'after'} className={group.round ? 'round' : 'after'}>
          <span className="xp-trace-round">{group.round ? round(group.round) : afterRound}</span>
          <span className="xp-trace-events">
            {group.events.map((event, i) => (
              <span
                key={i}
                className={event.action === marked ? 'marked' : undefined}
                style={{ '--delay': `${step * at++}ms` } as CSSProperties}
              >
                {names[event.action]}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function PawTally({
  done,
  total,
  label,
}: {
  readonly done: number
  readonly total: number
  readonly label: string
}) {
  const step = Math.min(120, 1500 / Math.max(done, 1))
  return (
    <div className="xp-tally" role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={i < done ? 'on' : undefined}
          style={{ '--delay': `${step * i}ms` } as CSSProperties}
        />
      ))}
    </div>
  )
}
