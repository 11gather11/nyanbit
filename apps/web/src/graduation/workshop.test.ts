import { describe, expect, it } from 'vite-plus/test'

import { defaultProject, type CareId } from './model'
import {
  openWorkshop,
  reduceWorkshop,
  testStatus,
  unsaved,
  type Workshop,
  type WorkshopEvent,
} from './workshop'

const run = (state: Workshop, ...events: WorkshopEvent[]) => events.reduce(reduceWorkshop, state)
const presses = (...actions: CareId[]): WorkshopEvent[] =>
  actions.map((action) => ({ type: 'care', action }))
const fresh = () => openWorkshop(defaultProject('もち'))
const win = presses('feed', 'feed', 'play', 'nap', 'play')
const lose = presses('play', 'play', 'play')

describe('playing and keeping tests', () => {
  it('keeps a finished game as a test with the buttons pressed and how it ended', () => {
    const state = run(fresh(), ...lose)
    expect(state.project.playtests).toEqual([
      { choices: ['play', 'play', 'play'], ended: { end: 'lost', stat: 'full' } },
    ])
    expect(state.recorded).toBe(1)
    expect(run(state, { type: 'care', action: 'feed' }).project.playtests).toHaveLength(1)
  })

  it('keeps nothing for a game left unfinished', () => {
    expect(run(fresh(), ...presses('feed', 'pet')).project.playtests).toEqual([])
  })

  it('starts the game over when the rules change mid-game, and says so', () => {
    const state = run(fresh(), ...presses('feed'), {
      type: 'edit',
      edit: { kind: 'goal', goal: { days: 12 } },
    })
    expect(state.game.day).toBe(0)
    expect(state.restarted).toBe(true)
  })

  it('never removes the last button', () => {
    const state = run(
      fresh(),
      ...(['feed', 'pet', 'play', 'nap'] as const).map((action): WorkshopEvent => ({
        type: 'edit',
        edit: { kind: 'toggle', action },
      })),
    )
    expect(state.project.game.logic.actions).toEqual(['nap'])
  })

  it('keeps the previous name while the box holds something unusable', () => {
    const state = run(fresh(), { type: 'name', raw: 'たま' }, { type: 'name', raw: '   ' })
    expect(state.project.game.name).toBe('たま')
    expect(state.nameInput).toBe('   ')
  })
})

describe('passing the tests', () => {
  it('needs rules changed from the sample, a win and a game that does not win', () => {
    const played = run(fresh(), ...win, { type: 'again' }, ...lose)
    expect(testStatus(played.project)).toMatchObject({
      built: false,
      win: 0,
      fail: 1,
      passed: false,
    })

    const built = run(played, { type: 'edit', edit: { kind: 'goal', goal: { days: 9 } } })
    expect(testStatus(built.project).passed).toBe(true)
  })

  it('replays every kept test with the current rules and flags the ones that changed', () => {
    const played = run(fresh(), ...win)
    // This order wins on day 5, so with only 4 days it runs out first.
    const shorter = run(played, { type: 'edit', edit: { kind: 'goal', goal: { days: 4 } } })
    const status = testStatus(shorter.project)
    expect(status.results).toEqual([{ now: { end: 'timeUp' }, changed: true }])
    expect(status.win).toBeUndefined()
    expect(status.fail).toBe(0)
  })
})

describe('saving', () => {
  it('has unsaved changes until saved, and none right after', () => {
    const edited = run(fresh(), { type: 'toy', toy: 'yarn' })
    expect(unsaved(fresh())).toBe(false)
    expect(unsaved(edited)).toBe(true)
    const saved = run(edited, { type: 'saved', revision: 3 })
    expect(unsaved(saved)).toBe(false)
    expect(saved.origin).toEqual({ kind: 'revision', revision: 3 })
  })
})
