import {
  bounds,
  statIds,
  type CareId,
  type GameLogic,
  type Outcome,
  type Rule,
  type StatId,
  type Stats,
} from './model'

// The rules as the app runs them. `code.ts` writes the same rules as a program; a test runs that
// program and checks it ends every game the same way as this.

export type Source =
  | { readonly kind: 'care'; readonly action: CareId }
  | { readonly kind: 'favorite' }
  | { readonly kind: 'daily' }
  | { readonly kind: 'rule'; readonly index: number }

export type Change = {
  readonly source: Source
  readonly stat: StatId
  readonly by: number
  // The value afterwards, which stays between 0 and 10.
  readonly to: number
}

// Every rule is checked once a day, in order, whether it fired or not.
export type RuleCheck = { readonly index: number; readonly seen: number; readonly passed: boolean }

export type Turn = {
  readonly day: number
  readonly action: CareId
  readonly before: Stats
  readonly after: Stats
  readonly changes: readonly Change[]
  readonly checks: readonly RuleCheck[]
}

export type Game = {
  readonly stats: Stats
  readonly day: number
  readonly turns: readonly Turn[]
  // Undefined while the game goes on.
  readonly outcome: Outcome | undefined
}

export function startGame(logic: GameLogic): Game {
  return { stats: logic.start, day: 0, turns: [], outcome: undefined }
}

export function holds(rule: Rule, seen: number): boolean {
  return rule.compare === 'atMost' ? seen <= rule.value : seen >= rule.value
}

function clamp(value: number): number {
  return Math.min(bounds.stat.max, Math.max(bounds.stat.min, value))
}

type Step = Omit<Turn, 'day' | 'action' | 'before'> & { readonly outcome: Outcome | undefined }

function step(logic: GameLogic, before: Stats, day: number, action: CareId): Step {
  const cat: Record<StatId, number> = { ...before }
  const changes: Change[] = []
  const change = (source: Source, stat: StatId, by: number) => {
    if (by === 0) return
    cat[stat] = clamp(cat[stat] + by)
    changes.push({ source, stat, by, to: cat[stat] })
  }
  for (const stat of statIds) change({ kind: 'care', action }, stat, logic.effects[action][stat])
  if (action === logic.favorite) change({ kind: 'favorite' }, 'joy', 1)
  for (const stat of statIds) change({ kind: 'daily' }, stat, logic.daily[stat])
  const checks: RuleCheck[] = []
  logic.rules.forEach((rule, index) => {
    const seen = cat[rule.stat]
    const passed = holds(rule, seen)
    checks.push({ index, seen, passed })
    if (passed) change({ kind: 'rule', index }, rule.change, rule.by)
  })
  return { after: cat, changes, checks, outcome: judge(logic, cat, day) }
}

function judge(logic: GameLogic, cat: Stats, day: number): Outcome | undefined {
  const empty = statIds.find((stat) => cat[stat] <= bounds.stat.min)
  if (empty) return { end: 'lost', stat: empty }
  if (cat[logic.goal.stat] >= logic.goal.reach) return { end: 'win' }
  if (day >= logic.goal.days) return { end: 'timeUp' }
  return undefined
}

/** One press of a button: one day passes. A finished game, or a button not in it, changes nothing. */
export function careFor(logic: GameLogic, game: Game, action: CareId): Game {
  if (game.outcome || !logic.actions.includes(action)) return game
  const day = game.day + 1
  const { outcome, ...turn } = step(logic, game.stats, day, action)
  return {
    stats: turn.after,
    day,
    turns: [...game.turns, { day, action, before: game.stats, ...turn }],
    outcome,
  }
}

/** Presses the buttons in order until the game ends or the list does. */
export function replay(logic: GameLogic, choices: readonly CareId[]): Game {
  return choices.reduce((game, action) => careFor(logic, game, action), startGame(logic))
}

export type Survey = {
  // The fewest presses that win, if any order of presses can.
  readonly shortestWin: readonly CareId[] | undefined
  // Some order of presses loses or runs out of days.
  readonly canFail: boolean
  // Rules whose condition no game ever meets.
  readonly idleRules: readonly number[]
}

/** Tries every order of presses, breadth first. Days and values are small, so this stays quick. */
export function survey(logic: GameLogic): Survey {
  type Node = { readonly stats: Stats; readonly day: number; readonly path: readonly CareId[] }
  const seen = new Set<string>()
  const fired = new Set<number>()
  let queue: Node[] = [{ stats: logic.start, day: 0, path: [] }]
  let shortestWin: readonly CareId[] | undefined
  let canFail = false
  while (queue.length > 0) {
    const next: Node[] = []
    for (const node of queue) {
      for (const action of logic.actions) {
        const day = node.day + 1
        const result = step(logic, node.stats, day, action)
        for (const check of result.checks) if (check.passed) fired.add(check.index)
        const path = [...node.path, action]
        if (result.outcome?.end === 'win') shortestWin ??= path
        else if (result.outcome) canFail = true
        else {
          const key = `${statIds.map((s) => result.after[s]).join(',')}@${day}`
          if (!seen.has(key)) {
            seen.add(key)
            next.push({ stats: result.after, day, path })
          }
        }
      }
    }
    queue = next
  }
  return {
    shortestWin,
    canFail,
    idleRules: logic.rules.map((_, i) => i).filter((i) => !fired.has(i)),
  }
}

/** The first day (from 1) on which two games pressed different buttons, if they ever did. */
export function firstDifference(a: readonly CareId[], b: readonly CareId[]): number | undefined {
  const length = Math.max(a.length, b.length)
  for (let i = 0; i < length; i++) if (a[i] !== b[i]) return i + 1
  return undefined
}
