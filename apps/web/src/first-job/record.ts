export type Reading = 'unopened' | 'blank' | 'marked' | 'offline'

export type Desk = {
  readonly mine: boolean
  readonly shared: boolean
  readonly reading: Reading
}

export const emptyDesk: Desk = { mine: false, shared: false, reading: 'unopened' }

export function write(desk: Desk): Desk {
  return { ...desk, mine: true }
}

export function send(desk: Desk): Desk {
  return { ...desk, shared: desk.shared || desk.mine }
}

export type Signal = 'online' | 'offline'

export function read(desk: Desk, signal: Signal): Desk {
  const reading: Reading = signal === 'offline' ? 'offline' : desk.shared ? 'marked' : 'blank'
  return { ...desk, reading }
}

export type Rule = 'guess' | 'cautious' | 'alwaysAsk'

export type Display = 'unopened' | 'done' | 'noRecord' | 'notYet' | 'unknown'

export function display(result: Reading, rule: Rule): Display {
  if (result === 'unopened') return 'unopened'
  if (rule === 'alwaysAsk') return 'unknown'
  switch (result) {
    case 'marked':
      return 'done'
    case 'blank':
      return 'noRecord'
    case 'offline':
      return rule === 'guess' ? 'notYet' : 'unknown'
  }
}

export type Trials = Readonly<Partial<Record<Signal, Display>>>

export function tryRule(desk: Desk, rule: Rule, signal: Signal, prior: Trials): Trials {
  return { ...prior, [signal]: display(read(desk, signal).reading, rule) }
}

export function ready(trials: Trials): boolean {
  return trials.online === 'done' && trials.offline === 'unknown'
}
