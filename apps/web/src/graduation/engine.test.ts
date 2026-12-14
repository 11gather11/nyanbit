import { describe, expect, it } from 'vite-plus/test'

import { careFor, firstDifference, replay, startGame, survey } from './engine'
import { defaultLogic, type GameLogic } from './model'

// Hand-traced from the sample rules: start full 6, joy 4, energy 7.
describe('one day of care', () => {
  it('applies the button, the favorite bonus, the day, then the rules, in that order', () => {
    const game = careFor(defaultLogic, startGame(defaultLogic), 'play')
    // play: full 6-1, joy 4+2, energy 7-2; favorite: joy +1; day: full -1, energy -1.
    expect(game.stats).toEqual({ full: 4, joy: 7, energy: 4 })
    expect(game.day).toBe(1)
    expect(game.turns[0]?.changes.map((c) => [c.source.kind, c.stat, c.by])).toEqual([
      ['care', 'full', -1],
      ['care', 'joy', 2],
      ['care', 'energy', -2],
      ['favorite', 'joy', 1],
      ['daily', 'full', -1],
      ['daily', 'energy', -1],
    ])
    expect(game.turns[0]?.checks).toEqual([{ index: 0, seen: 4, passed: false }])
  })

  it('wins with feed, feed, play, nap, play on day 5', () => {
    const game = replay(defaultLogic, ['feed', 'feed', 'play', 'nap', 'play'])
    expect(game.outcome).toEqual({ end: 'win' })
    expect(game.day).toBe(5)
    expect(game.stats).toEqual({ full: 3, joy: 10, energy: 1 })
  })

  it('loses when a value reaches 0, checking full before the others', () => {
    // Day 3: full and energy both hit 0; rule 1 still runs first and drops joy to 8.
    const game = replay(defaultLogic, ['play', 'play', 'play'])
    expect(game.outcome).toEqual({ end: 'lost', stat: 'full' })
    expect(game.stats).toEqual({ full: 0, joy: 8, energy: 0 })
  })

  it('runs out of days when the goal is not reached in time', () => {
    const logic: GameLogic = { ...defaultLogic, goal: { stat: 'joy', reach: 10, days: 3 } }
    const game = replay(logic, ['pet', 'pet', 'pet', 'pet'])
    expect(game.outcome).toEqual({ end: 'timeUp' })
    expect(game.day).toBe(3)
  })

  it('keeps every value between 0 and 10, and records the value it stopped at', () => {
    const game = replay(defaultLogic, ['feed', 'feed'])
    expect(game.stats.full).toBe(9)
    const capped = game.turns[1]?.changes.find((c) => c.source.kind === 'care')
    expect(capped).toMatchObject({ stat: 'full', by: 3, to: 10 })
  })

  it('lets a later rule see what an earlier rule changed the same day', () => {
    const logic: GameLogic = {
      ...defaultLogic,
      rules: [
        { stat: 'joy', compare: 'atLeast', value: 0, change: 'energy', by: 3 },
        { stat: 'energy', compare: 'atLeast', value: 9, change: 'joy', by: 2 },
      ],
    }
    // pet: joy 5; day: full 5, energy 6; rule 1: energy 9; rule 2 sees 9: joy 7.
    const game = careFor(logic, startGame(logic), 'pet')
    expect(game.stats).toEqual({ full: 5, joy: 7, energy: 9 })
  })

  it('ignores a button that is not in the game, and any press after the end', () => {
    const logic: GameLogic = { ...defaultLogic, actions: ['feed'] }
    const start = startGame(logic)
    expect(careFor(logic, start, 'play')).toBe(start)
    const over = replay(defaultLogic, ['play', 'play', 'play'])
    expect(careFor(defaultLogic, over, 'feed')).toBe(over)
  })
})

describe('rule check', () => {
  it('finds the quickest win of the sample and that it can also be lost', () => {
    const result = survey(defaultLogic)
    expect(result.shortestWin).toHaveLength(5)
    expect(replay(defaultLogic, result.shortestWin ?? []).outcome).toEqual({ end: 'win' })
    expect(result.canFail).toBe(true)
    expect(result.idleRules).toEqual([])
  })

  it('reports a goal no order of presses can reach', () => {
    const logic: GameLogic = {
      ...defaultLogic,
      actions: ['pet'],
      goal: { stat: 'energy', reach: 10, days: 10 },
    }
    expect(survey(logic).shortestWin).toBeUndefined()
  })

  it('reports a rule whose condition is never met', () => {
    const logic: GameLogic = {
      ...defaultLogic,
      actions: ['pet'],
      rules: [{ stat: 'full', compare: 'atLeast', value: 9, change: 'joy', by: 1 }],
    }
    expect(survey(logic).idleRules).toEqual([0])
  })
})

describe('first difference', () => {
  it('names the first day two games pressed different buttons', () => {
    expect(firstDifference(['feed', 'play', 'nap'], ['feed', 'pet', 'nap'])).toBe(2)
    expect(firstDifference(['feed'], ['feed', 'pet'])).toBe(2)
    expect(firstDifference(['feed'], ['feed'])).toBeUndefined()
  })
})
