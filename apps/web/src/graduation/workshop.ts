import type { Toy } from '../lesson/types'
import { careFor, replay, startGame, type Game } from './engine'
import {
  bounds,
  careIds,
  cleanNote,
  defaultLogic,
  parseCatName,
  presets,
  sameLogic,
  type CareId,
  type GameLogic,
  type Goal,
  type Outcome,
  type PresetId,
  type Project,
  type Rule,
  type StatId,
} from './model'

// The whole page's state: the project being made, the game being played with its rules, and
// what the project was last saved or opened as.

export type LogicEdit =
  | { readonly kind: 'start' | 'daily'; readonly stat: StatId; readonly value: number }
  | { readonly kind: 'toggle'; readonly action: CareId }
  | {
      readonly kind: 'effect'
      readonly action: CareId
      readonly stat: StatId
      readonly value: number
    }
  | { readonly kind: 'favorite'; readonly action: CareId }
  | { readonly kind: 'preset'; readonly preset: PresetId }
  | { readonly kind: 'addRule' }
  | { readonly kind: 'removeRule'; readonly index: number }
  | { readonly kind: 'rule'; readonly index: number; readonly rule: Partial<Rule> }
  | { readonly kind: 'goal'; readonly goal: Partial<Goal> }
  | { readonly kind: 'reset' }

export const newRule: Rule = { stat: 'energy', compare: 'atMost', value: 2, change: 'joy', by: -1 }

export function applyEdit(logic: GameLogic, edit: LogicEdit): GameLogic {
  switch (edit.kind) {
    case 'start':
      return { ...logic, start: { ...logic.start, [edit.stat]: edit.value } }
    case 'daily':
      return { ...logic, daily: { ...logic.daily, [edit.stat]: edit.value } }
    case 'toggle': {
      const has = logic.actions.includes(edit.action)
      if (has && logic.actions.length === 1) return logic
      return {
        ...logic,
        actions: careIds.filter((id) => (id === edit.action ? !has : logic.actions.includes(id))),
      }
    }
    case 'effect':
      return {
        ...logic,
        effects: {
          ...logic.effects,
          [edit.action]: { ...logic.effects[edit.action], [edit.stat]: edit.value },
        },
      }
    case 'favorite':
      return { ...logic, favorite: edit.action }
    case 'preset':
      return { ...logic, ...presets[edit.preset] }
    case 'addRule':
      if (logic.rules.length >= bounds.rules) return logic
      return { ...logic, rules: [...logic.rules, newRule] }
    case 'removeRule':
      return { ...logic, rules: logic.rules.filter((_, i) => i !== edit.index) }
    case 'rule':
      return {
        ...logic,
        rules: logic.rules.map((rule, i) => (i === edit.index ? { ...rule, ...edit.rule } : rule)),
      }
    case 'goal':
      return { ...logic, goal: { ...logic.goal, ...edit.goal } }
    case 'reset':
      return defaultLogic
  }
}

// Where the open project came from, so the page can say whether it has unsaved changes.
export type Origin =
  | { readonly kind: 'new' }
  | { readonly kind: 'revision'; readonly revision: number }
  | { readonly kind: 'file' }

export type Workshop = {
  readonly project: Project
  // The name box as typed, which may not be a usable name yet.
  readonly nameInput: string
  readonly game: Game
  // The game was thrown away because its rules changed mid-game.
  readonly restarted: boolean
  readonly origin: Origin
  readonly baseline: Project
  // Bumped when the learner does something that could finish the tests.
  readonly checked: number
  // How many tests the last game added as, counted from 1. Cleared by the next press.
  readonly recorded: number | undefined
}

export type WorkshopEvent =
  | { readonly type: 'edit'; readonly edit: LogicEdit }
  | { readonly type: 'name'; readonly raw: string }
  | { readonly type: 'toy'; readonly toy: Toy }
  | { readonly type: 'care'; readonly action: CareId }
  | { readonly type: 'again' }
  | { readonly type: 'removeTest'; readonly index: number }
  | { readonly type: 'runTests' }
  | { readonly type: 'note'; readonly raw: string }
  | { readonly type: 'load'; readonly project: Project; readonly origin: Origin }
  | { readonly type: 'saved'; readonly revision: number }

export function openWorkshop(project: Project, origin: Origin = { kind: 'new' }): Workshop {
  return {
    project,
    nameInput: project.game.name,
    game: startGame(project.game.logic),
    restarted: false,
    origin,
    baseline: project,
    checked: 0,
    recorded: undefined,
  }
}

export function reduceWorkshop(state: Workshop, event: WorkshopEvent): Workshop {
  const { project } = state
  switch (event.type) {
    case 'edit': {
      const logic = applyEdit(project.game.logic, event.edit)
      if (logic === project.game.logic || sameLogic(logic, project.game.logic)) return state
      return {
        ...state,
        project: { ...project, game: { ...project.game, logic } },
        game: startGame(logic),
        restarted: state.game.turns.length > 0 && !state.game.outcome,
        recorded: undefined,
      }
    }
    case 'name': {
      const name = parseCatName(event.raw)
      return {
        ...state,
        nameInput: event.raw,
        project: name ? { ...project, game: { ...project.game, name } } : project,
      }
    }
    case 'toy':
      return { ...state, project: { ...project, game: { ...project.game, toy: event.toy } } }
    case 'care': {
      const game = careFor(project.game.logic, state.game, event.action)
      if (game === state.game) return state
      const base = { ...state, game, restarted: false, recorded: undefined }
      if (!game.outcome) return base
      const playtests = [
        ...project.playtests,
        { choices: game.turns.map((turn) => turn.action), ended: game.outcome },
      ].slice(-bounds.playtests)
      return {
        ...base,
        project: { ...project, playtests },
        checked: state.checked + 1,
        recorded: playtests.length,
      }
    }
    case 'again':
      return {
        ...state,
        game: startGame(project.game.logic),
        restarted: false,
        recorded: undefined,
      }
    case 'removeTest':
      return {
        ...state,
        project: { ...project, playtests: project.playtests.filter((_, i) => i !== event.index) },
        recorded: undefined,
      }
    case 'runTests':
      return { ...state, checked: state.checked + 1 }
    case 'note':
      return { ...state, project: { ...project, note: cleanNote(event.raw) } }
    case 'load':
      return openWorkshop(event.project, event.origin)
    case 'saved':
      return { ...state, origin: { kind: 'revision', revision: event.revision }, baseline: project }
  }
}

export function unsaved(state: Workshop): boolean {
  return JSON.stringify(state.project) !== JSON.stringify(state.baseline)
}

export type TestResult = {
  readonly now: Outcome | undefined
  readonly changed: boolean
}

export type TestStatus = {
  readonly built: boolean
  readonly results: readonly TestResult[]
  // Indexes of the newest record that wins, and of the newest that does not, with today's rules.
  readonly win: number | undefined
  readonly fail: number | undefined
  readonly passed: boolean
}

/** Every kept test, replayed with the rules as they are now. */
export function testStatus(project: Project): TestStatus {
  const logic = project.game.logic
  const results = project.playtests.map((test) => {
    const now = replay(logic, test.choices).outcome
    return { now, changed: JSON.stringify(now) !== JSON.stringify(test.ended) }
  })
  const newest = (match: (outcome: Outcome) => boolean) => {
    const at = results.findLastIndex((result) => result.now !== undefined && match(result.now))
    return at < 0 ? undefined : at
  }
  const built = !sameLogic(logic, defaultLogic)
  const win = newest((outcome) => outcome.end === 'win')
  const fail = newest((outcome) => outcome.end !== 'win')
  return { built, results, win, fail, passed: built && win !== undefined && fail !== undefined }
}
