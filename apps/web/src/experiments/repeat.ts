import type { CodeLanguage } from '../lesson/practice'

export const scopes = ['inside', 'after'] as const
export type Scope = (typeof scopes)[number]

export type RepeatStep<A extends string> = { readonly action: A; readonly scope: Scope }

export type RepeatPlan<A extends string> = {
  readonly count: number
  readonly steps: readonly RepeatStep<A>[]
}

export type TraceEvent<A extends string> = {
  readonly action: A
  readonly round: number | undefined
}

export function repeatTrace<A extends string>(plan: RepeatPlan<A>): readonly TraceEvent<A>[] {
  const inside = plan.steps.filter((step) => step.scope === 'inside')
  const after = plan.steps.filter((step) => step.scope === 'after')
  const rounds = Array.from({ length: plan.count }, (_, i) =>
    inside.map((step) => ({ action: step.action, round: i + 1 })),
  )
  return [...rounds.flat(), ...after.map((step) => ({ action: step.action, round: undefined }))]
}

export function timesRun<A extends string>(trace: readonly TraceEvent<A>[], action: A): number {
  return trace.filter((event) => event.action === action).length
}

export function traceGroups<A extends string>(
  trace: readonly TraceEvent<A>[],
): readonly { readonly round: number | undefined; readonly events: readonly TraceEvent<A>[] }[] {
  const groups: { round: number | undefined; events: TraceEvent<A>[] }[] = []
  for (const event of trace) {
    const last = groups.at(-1)
    if (last && last.round === event.round) last.events.push(event)
    else groups.push({ round: event.round, events: [event] })
  }
  return groups
}

export type RepeatNames<A extends string> = {
  readonly count: string
  readonly calls: Readonly<Record<A, string>>
}

export type RepeatCode<A extends string> = {
  readonly lines: readonly string[]
  readonly firstLoopLine: number
  readonly lastLoopLine: number
  readonly lineOf: Readonly<Record<A, number>>
}

const snake = (name: string) => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)

export function repeatCode<A extends string>(
  language: CodeLanguage,
  plan: RepeatPlan<A>,
  names: RepeatNames<A>,
): RepeatCode<A> {
  const python = language === 'python'
  const name = (n: string) => (python ? snake(n) : n)
  const count = name(names.count)
  const call = (action: A) => `${name(names.calls[action])}()${python ? '' : ';'}`
  const indent = python ? '    ' : '  '
  const inside = plan.steps.filter((step) => step.scope === 'inside')
  const after = plan.steps.filter((step) => step.scope === 'after')
  const lines = [
    {
      js: `let ${count} = ${plan.count};`,
      ts: `let ${count}: number = ${plan.count};`,
      python: `${count} = ${plan.count}`,
    }[language],
    {
      js: `for (let i = 1; i <= ${count}; i++) {`,
      ts: `for (let i: number = 1; i <= ${count}; i++) {`,
      python: `for i in range(1, ${count} + 1):`,
    }[language],
    ...inside.map((step) => indent + call(step.action)),
    ...(python ? [] : ['}']),
    ...after.map((step) => call(step.action)),
  ]
  const lastLoopLine = 2 + inside.length + (python ? 0 : 1)
  const lineOf = Object.fromEntries([
    ...inside.map((step, i) => [step.action, 3 + i]),
    ...after.map((step, i) => [step.action, lastLoopLine + 1 + i]),
  ]) as Record<A, number>
  return { lines, firstLoopLine: 2, lastLoopLine, lineOf }
}
