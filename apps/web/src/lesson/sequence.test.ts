import { describe, expect, it } from 'vite-plus/test'

import {
  initialSequence,
  intendedOrder,
  reduceSequence,
  viewSequence,
  type SequenceEvent,
} from './sequence'

const play = (...events: SequenceEvent[]) => events.reduce(reduceSequence, initialSequence)
const step: SequenceEvent = { type: 'step' }

describe('sequence', () => {
  it('starts with the photo first, which keeps the cat without its tag', () => {
    expect(initialSequence.order).not.toEqual(intendedOrder)
    expect(viewSequence(play(step))).toMatchObject({
      outcome: 'running',
      scene: { tagged: false, photo: { tagged: false } },
    })
    expect(viewSequence(play(step, step))).toMatchObject({
      outcome: 'mismatch',
      scene: { tagged: true, photo: { tagged: false } },
    })
  })

  it('gets the tag into the photo once the tag goes first', () => {
    const swapped = play(step, step, { type: 'move', index: 1, by: -1 })
    expect(swapped).toEqual({ order: intendedOrder, ran: 0 })
    expect(viewSequence(swapped).scene).toEqual({ tagged: false, photo: undefined })

    expect(viewSequence(reduceSequence(swapped, step))).toMatchObject({
      outcome: 'running',
      scene: { tagged: true, photo: undefined },
    })
    expect(
      viewSequence(play(step, step, { type: 'move', index: 1, by: -1 }, step, step)),
    ).toMatchObject({
      outcome: 'match',
      scene: { tagged: true, photo: { tagged: true } },
    })
  })

  it('ignores a move past either end', () => {
    expect(play({ type: 'move', index: 0, by: -1 })).toBe(initialSequence)
    expect(play({ type: 'move', index: 1, by: 1 })).toBe(initialSequence)
  })

  it('starts over from the first step after the last one ran', () => {
    expect(play(step, step, step)).toEqual({ ...initialSequence, ran: 1 })
  })
})
