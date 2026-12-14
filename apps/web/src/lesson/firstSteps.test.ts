import { describe, expect, it } from 'vite-plus/test'

import {
  initialFirstSteps,
  reduceFirstSteps,
  viewFirstSteps,
  type FirstStepsAction,
} from './firstSteps'

const play = (...actions: FirstStepsAction[]) => actions.reduce(reduceFirstSteps, initialFirstSteps)

describe('first steps', () => {
  it('changes the result only when the cat is petted again, not when a reaction is chosen', () => {
    const chosen = play({ type: 'pet' }, { type: 'choose', reaction: 'jump' })
    expect(chosen.last?.reaction).toBe('happy')
    expect(viewFirstSteps(chosen)).toMatchObject({ stage: 'pending', pending: true })

    const petted = reduceFirstSteps(chosen, { type: 'pet' })
    expect(petted.last).toEqual({ reaction: 'jump', count: 2, before: 'happy' })
    expect(viewFirstSteps(petted)).toMatchObject({ stage: 'changed', done: [true, true, true] })
  })

  it('starts with a success before asking for any choice', () => {
    expect(play({ type: 'choose', reaction: 'jump' })).toEqual(initialFirstSteps)
    expect(viewFirstSteps(play({ type: 'pet' })).stage).toBe('first')
  })
})
