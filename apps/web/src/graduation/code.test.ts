import { runInNewContext } from 'node:vm'

import { describe, expect, it } from 'vite-plus/test'

import { codeText, gameCode } from './code'
import { replay } from './engine'
import { bounds, careIds, comparisons, defaultLogic, statIds, type GameLogic } from './model'
import { graduationEn } from './text.en'
import { graduationJa } from './text.ja'

// A small seeded generator, so a failure names a case that can be run again.
function random(seed: number) {
  let s = seed
  return (n: number) => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n)
  }
}

function randomLogic(pick: (n: number) => number): GameLogic {
  const between = (r: { readonly min: number; readonly max: number }) =>
    r.min + pick(r.max - r.min + 1)
  const stats = (r: { readonly min: number; readonly max: number }) => ({
    full: between(r),
    joy: between(r),
    energy: between(r),
  })
  const stat = () => statIds[pick(statIds.length)] ?? 'joy'
  const actions = careIds.filter(() => pick(3) > 0)
  return {
    start: stats(bounds.start),
    actions: actions.length > 0 ? actions : ['pet'],
    effects: {
      feed: stats(bounds.change),
      pet: stats(bounds.change),
      play: stats(bounds.change),
      nap: stats(bounds.change),
    },
    favorite: careIds[pick(careIds.length)] ?? 'play',
    daily: stats(bounds.change),
    rules: Array.from({ length: pick(bounds.rules + 1) }, () => ({
      stat: stat(),
      compare: comparisons[pick(2)] ?? 'atMost',
      value: between(bounds.stat),
      change: stat(),
      by: between(bounds.change),
    })),
    goal: { stat: stat(), reach: between(bounds.reach), days: between(bounds.days) },
  }
}

// The generated program on its own, as the downloaded file runs it.
function runProgram(logic: GameLogic, choices: readonly string[]): unknown {
  const source = codeText(gameCode(logic, graduationJa.code))
  return runInNewContext(`${source}\nJSON.stringify(playtest(${JSON.stringify(choices)}))`)
}

describe('rules as code', () => {
  it('ends every game exactly as the app does', () => {
    const pick = random(9)
    for (let i = 0; i < 300; i++) {
      const logic = randomLogic(pick)
      const choices = Array.from(
        { length: 1 + pick(22) },
        () => logic.actions[pick(logic.actions.length)],
      )
      const app = replay(logic, choices as never).outcome ?? { end: 'unfinished' }
      expect(JSON.parse(runProgram(logic, choices as string[]) as string), `case ${i}`).toEqual(app)
    }
  })

  it('writes each authored value where a learner can find it', () => {
    const text = codeText(gameCode(defaultLogic, graduationJa.code))
    expect(text).toContain('const start = { full: 6, joy: 4, energy: 7 }')
    expect(text).toContain('const goal = { stat: "joy", reach: 10, days: 8 }')
    expect(text).toContain(
      '// ルール1：おなかが2以下なら\n  if (cat.full <= 2) change(cat, "joy", -2)',
    )
    expect(text).toContain('  play(cat) {\n    change(cat, "full", -1)\n    change(cat, "joy", +2)')
  })

  it('leaves out buttons that are not in the game, and says when a button changes nothing', () => {
    const logic: GameLogic = {
      ...defaultLogic,
      actions: ['pet'],
      effects: { ...defaultLogic.effects, pet: { full: 0, joy: 0, energy: 0 } },
    }
    const text = codeText(gameCode(logic, graduationEn.code))
    expect(text).not.toContain('feed(cat)')
    expect(text).toContain('  pet(cat) {\n    // Nothing changes\n  },')
  })
})
