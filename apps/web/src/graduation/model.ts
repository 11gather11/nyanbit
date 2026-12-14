import type { Toy } from '../lesson/types'

// Everything the learner authors is one of these values. Only `GameLogic` becomes code, so the
// cat's name and the learner's note can never end up inside a program.

export const statIds = ['full', 'joy', 'energy'] as const
export type StatId = (typeof statIds)[number]
export type Stats = Readonly<Record<StatId, number>>

export const careIds = ['feed', 'pet', 'play', 'nap'] as const
export type CareId = (typeof careIds)[number]

export const toyIds = ['ball', 'yarn', 'wand'] as const satisfies readonly Toy[]

export const comparisons = ['atMost', 'atLeast'] as const
export type Comparison = (typeof comparisons)[number]

export const bounds = {
  stat: { min: 0, max: 10 },
  start: { min: 1, max: 10 },
  change: { min: -3, max: 3 },
  reach: { min: 1, max: 10 },
  days: { min: 3, max: 20 },
  rules: 4,
  name: 8,
  note: 400,
  playtests: 6,
  revisions: 5,
} as const

// "If full is at most 2, joy changes by -2", checked once at the end of every day.
export type Rule = {
  readonly stat: StatId
  readonly compare: Comparison
  readonly value: number
  readonly change: StatId
  readonly by: number
}

// Win when `stat` reaches `reach` within `days` days.
export type Goal = { readonly stat: StatId; readonly reach: number; readonly days: number }

export type GameLogic = {
  readonly start: Stats
  // The buttons in the game, in order. Never empty, never repeated.
  readonly actions: readonly CareId[]
  readonly effects: Readonly<Record<CareId, Stats>>
  // Doing this one gives one extra joy.
  readonly favorite: CareId
  // What one day does to the cat on its own.
  readonly daily: Stats
  readonly rules: readonly Rule[]
  readonly goal: Goal
}

declare const catNameBrand: unique symbol
// Passed `parseCatName`: one short line with nothing invisible. Shown as text only.
export type CatName = string & { readonly [catNameBrand]: true }

export type CatGame = {
  readonly name: CatName
  readonly toy: Toy
  readonly logic: GameLogic
}

export type Outcome =
  | { readonly end: 'win' }
  | { readonly end: 'lost'; readonly stat: StatId }
  | { readonly end: 'timeUp' }

// One finished game: the buttons pressed, and how it ended with the rules of that moment.
export type Playtest = { readonly choices: readonly CareId[]; readonly ended: Outcome }

// What the learner is working on. Saved as a whole, exported as a whole.
export type Project = {
  readonly game: CatGame
  readonly playtests: readonly Playtest[]
  readonly note: string
}

export const presetIds = ['foodie', 'playful', 'sleepy'] as const
export type PresetId = (typeof presetIds)[number]

// A personality is a favorite thing plus what a day does to the cat.
export const presets: Readonly<
  Record<PresetId, { readonly favorite: CareId; readonly daily: Stats }>
> = {
  foodie: { favorite: 'feed', daily: { full: -2, joy: 0, energy: -1 } },
  playful: { favorite: 'play', daily: { full: -1, joy: -1, energy: -1 } },
  sleepy: { favorite: 'nap', daily: { full: -1, joy: 0, energy: -2 } },
}

export const defaultLogic: GameLogic = {
  start: { full: 6, joy: 4, energy: 7 },
  actions: ['feed', 'pet', 'play', 'nap'],
  effects: {
    feed: { full: 3, joy: 0, energy: 0 },
    pet: { full: 0, joy: 1, energy: 0 },
    play: { full: -1, joy: 2, energy: -2 },
    nap: { full: -1, joy: 0, energy: 3 },
  },
  favorite: 'play',
  daily: { full: -1, joy: 0, energy: -1 },
  rules: [{ stat: 'full', compare: 'atMost', value: 2, change: 'joy', by: -2 }],
  goal: { stat: 'joy', reach: 10, days: 8 },
}

export function defaultProject(name: string): Project {
  return {
    game: { name: parseCatName(name) ?? fallbackName, toy: 'ball', logic: defaultLogic },
    playtests: [],
    note: '',
  }
}

const fallbackName = 'cat' as CatName

// Controls, bidi overrides and zero-width marks could hide or flip text; the joiner stays for emoji.
const invisible =
  /[\p{Cc}\u00ad\u061c\u180e\u200b\u200c\u200e\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\ufeff]/gu

export function cleanText(raw: string): string {
  return raw.normalize('NFC').replace(invisible, '')
}

/** Undefined when nothing is left, or when it is longer than the tag holds. */
export function parseCatName(raw: string): CatName | undefined {
  const name = cleanText(raw.replace(/\s+/gu, ' ')).trim()
  if (name === '' || [...name].length > bounds.name) return undefined
  return name as CatName
}

// Keeps line breaks, drops everything else invisible, and stops at the length limit.
export function cleanNote(raw: string): string {
  const lines = raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => cleanText(line.replace(/\t/g, ' ')))
  return [...lines.join('\n')].slice(0, bounds.note).join('')
}

export function sameLogic(a: GameLogic, b: GameLogic): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

export function outcomeKey(outcome: Outcome | undefined): string {
  if (!outcome) return 'unfinished'
  return outcome.end === 'lost' ? `lost:${outcome.stat}` : outcome.end
}

// ---- Reading values that crossed a boundary: storage, or a file the learner chose ----

type Raw = Record<string, unknown>

function isRecord(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function int(value: unknown, range: { readonly min: number; readonly max: number }) {
  return Number.isInteger(value) && (value as number) >= range.min && (value as number) <= range.max
    ? (value as number)
    : undefined
}

function oneOf<T extends string>(value: unknown, options: readonly T[]): T | undefined {
  return (options as readonly unknown[]).includes(value) ? (value as T) : undefined
}

function parseStats(value: unknown, range: { readonly min: number; readonly max: number }) {
  if (!isRecord(value)) return undefined
  const out: Partial<Record<StatId, number>> = {}
  for (const stat of statIds) {
    const n = int(value[stat], range)
    if (n === undefined) return undefined
    out[stat] = n
  }
  return out as Stats
}

function parseRule(value: unknown): Rule | undefined {
  if (!isRecord(value)) return undefined
  const stat = oneOf(value['stat'], statIds)
  const compare = oneOf(value['compare'], comparisons)
  const at = int(value['value'], bounds.stat)
  const change = oneOf(value['change'], statIds)
  const by = int(value['by'], bounds.change)
  if (!stat || !compare || at === undefined || !change || by === undefined) return undefined
  return { stat, compare, value: at, change, by }
}

export function parseLogic(value: unknown): GameLogic | undefined {
  if (!isRecord(value)) return undefined
  const start = parseStats(value['start'], bounds.start)
  const daily = parseStats(value['daily'], bounds.change)
  const favorite = oneOf(value['favorite'], careIds)
  const rawActions = value['actions']
  const actions = Array.isArray(rawActions) ? rawActions.map((a) => oneOf(a, careIds)) : []
  if (
    actions.length === 0 ||
    actions.some((a) => a === undefined) ||
    new Set(actions).size !== actions.length
  )
    return undefined
  const rawEffects = value['effects']
  if (!isRecord(rawEffects)) return undefined
  const effects: Partial<Record<CareId, Stats>> = {}
  for (const id of careIds) {
    const effect = parseStats(rawEffects[id], bounds.change)
    if (!effect) return undefined
    effects[id] = effect
  }
  const rawRules = value['rules']
  if (!Array.isArray(rawRules) || rawRules.length > bounds.rules) return undefined
  const rules = rawRules.map(parseRule)
  const rawGoal = value['goal']
  if (!isRecord(rawGoal)) return undefined
  const goal = {
    stat: oneOf(rawGoal['stat'], statIds),
    reach: int(rawGoal['reach'], bounds.reach),
    days: int(rawGoal['days'], bounds.days),
  }
  if (
    !start ||
    !daily ||
    !favorite ||
    rules.some((r) => r === undefined) ||
    !goal.stat ||
    goal.reach === undefined ||
    goal.days === undefined
  )
    return undefined
  return {
    start,
    actions: actions as CareId[],
    effects: effects as Record<CareId, Stats>,
    favorite,
    daily,
    rules: rules as Rule[],
    goal: { stat: goal.stat, reach: goal.reach, days: goal.days },
  }
}

function parseOutcome(value: unknown): Outcome | undefined {
  if (!isRecord(value)) return undefined
  if (value['end'] === 'win' || value['end'] === 'timeUp') return { end: value['end'] }
  const stat = oneOf(value['stat'], statIds)
  return value['end'] === 'lost' && stat ? { end: 'lost', stat } : undefined
}

function parsePlaytest(value: unknown): Playtest | undefined {
  if (!isRecord(value) || !Array.isArray(value['choices'])) return undefined
  const choices = value['choices'].map((c) => oneOf(c, careIds))
  const ended = parseOutcome(value['ended'])
  if (!ended || choices.length > bounds.days.max || choices.some((c) => c === undefined))
    return undefined
  return { choices: choices as CareId[], ended }
}

export function parseProject(value: unknown): Project | undefined {
  if (!isRecord(value) || !isRecord(value['game'])) return undefined
  const rawGame = value['game']
  const name = typeof rawGame['name'] === 'string' ? parseCatName(rawGame['name']) : undefined
  const toy = oneOf(rawGame['toy'], toyIds)
  const logic = parseLogic(rawGame['logic'])
  if (!name || !toy || !logic) return undefined
  const rawTests = Array.isArray(value['playtests']) ? value['playtests'] : []
  const playtests = rawTests
    .map(parsePlaytest)
    .filter((test): test is Playtest => test !== undefined)
    .slice(0, bounds.playtests)
  const note = typeof value['note'] === 'string' ? cleanNote(value['note']) : ''
  return { game: { name, toy, logic }, playtests, note }
}
