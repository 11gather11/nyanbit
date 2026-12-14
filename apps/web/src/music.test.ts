import { describe, expect, it } from 'vite-plus/test'

import { createMusic, type MusicArea, type MusicEnv } from './music'

// Just enough of Web Audio to see which loops exist, how loud they are and what is still wired.
function fakeAudio() {
  const param = () => {
    const p = {
      value: 0,
      setValueAtTime: (v: number) => void (p.value = v),
      linearRampToValueAtTime: (v: number) => void (p.value = v),
      exponentialRampToValueAtTime: (v: number) => void (p.value = v),
      cancelScheduledValues: () => {},
    }
    return p
  }
  const context = {
    currentTime: 0,
    state: 'suspended' as AudioContextState,
    destination: { kind: 'destination' },
    resumed: 0,
    oscillators: 0,
    buses: [] as { gain: ReturnType<typeof param>; wired: boolean }[],
    resume() {
      this.resumed += 1
      this.state = 'running'
      return Promise.resolve()
    },
    createGain() {
      const node = {
        context,
        gain: param(),
        connect: (next: unknown) => next,
      }
      return node
    },
    createBiquadFilter() {
      const bus = context.buses.at(-1)
      const filter = {
        type: '',
        frequency: param(),
        connect: (next: unknown) => {
          if (bus && next === context.destination) bus.wired = true
          return next
        },
        disconnect: () => {
          if (bus) bus.wired = false
        },
      }
      return filter
    },
    createOscillator() {
      context.oscillators += 1
      return {
        type: '',
        frequency: param(),
        connect: (next: unknown) => next,
        start: () => {},
        stop: () => {},
      }
    },
  }
  // Each loop makes one bus gain right before its filter; record it there.
  const createGain = context.createGain.bind(context)
  let nextIsBus = true
  context.createGain = () => {
    const node = createGain()
    if (nextIsBus) context.buses.push({ gain: node.gain, wired: false })
    nextIsBus = false
    return node
  }
  const createOscillator = context.createOscillator.bind(context)
  context.createOscillator = () => {
    nextIsBus = false
    return createOscillator()
  }
  return {
    context,
    // A new loop starts with a fresh bus.
    expectBus: () => void (nextIsBus = true),
  }
}

function setup() {
  const audio = fakeAudio()
  const timers = new Set<() => void>()
  const later: (() => void)[] = []
  const queue: (() => void)[] = []
  const heard: (MusicArea | undefined)[] = []
  const env: MusicEnv = {
    context: () => {
      audio.expectBus()
      return audio.context as unknown as ReturnType<MusicEnv['context']>
    },
    every: (run) => {
      timers.add(run)
      return () => timers.delete(run)
    },
    after: (run) => void later.push(run),
    soon: (run) => void queue.push(run),
    playing: (area) => void heard.push(area),
  }
  const music = createMusic(env)
  const settle = () => {
    while (queue.length) queue.shift()?.()
    while (later.length) later.shift()?.()
  }
  const wired = () => audio.context.buses.filter((bus) => bus.wired)
  return { music, audio, timers, settle, heard, wired }
}

describe('music', () => {
  it('stays silent until it is switched on and a gesture lets sound start', () => {
    const { music, settle, timers, heard, audio } = setup()
    music.claim('map')
    settle()
    expect(timers.size).toBe(0)
    music.configure(true, 0.5)
    settle()
    expect(timers.size).toBe(0)
    expect(audio.context.oscillators).toBe(0)

    music.unlock()
    settle()
    expect(audio.context.resumed).toBe(1)
    expect(timers.size).toBe(1)
    expect(heard.at(-1)).toBe('map')
    expect(audio.context.oscillators).toBeGreaterThan(0)
  })

  it('keeps one loop when a page gives its claim back and takes it again in one commit', () => {
    const { music, settle, timers, wired, audio } = setup()
    music.configure(true, 0.5)
    music.unlock()
    const release = music.claim('forest')
    settle()
    expect(audio.context.buses).toHaveLength(1)

    release()
    music.claim('forest')
    settle()
    expect(audio.context.buses).toHaveLength(1)
    expect(timers.size).toBe(1)
    expect(wired()).toHaveLength(1)
  })

  it('moves to the next page’s loop, and keeps playing between pages of one area', () => {
    const { music, settle, timers, wired, heard, audio } = setup()
    music.configure(true, 0.5)
    music.unlock()
    let release = music.claim('map')
    settle()
    release()
    release = music.claim('forest')
    settle()
    expect(heard).toEqual(['map', 'forest'])
    expect(timers.size).toBe(1)
    expect(wired()).toHaveLength(1)

    // From the variables lesson to the playground: both are in the forest.
    release()
    release()
    release = music.claim('forest')
    settle()
    expect(audio.context.buses).toHaveLength(2)
    expect(heard).toEqual(['map', 'forest'])
  })

  it('pauses while the page is hidden and comes back when it is shown', () => {
    const { music, settle, timers, wired, heard } = setup()
    music.configure(true, 0.5)
    music.unlock()
    music.claim('trail')
    settle()
    music.setHidden(true)
    settle()
    expect(timers.size).toBe(0)
    expect(wired()).toHaveLength(0)
    music.setHidden(false)
    settle()
    expect(timers.size).toBe(1)
    expect(heard).toEqual(['trail', undefined, 'trail'])
  })

  it('stops and unwires everything when switched off or when no page asks for it', () => {
    const { music, settle, timers, wired } = setup()
    music.configure(true, 0.5)
    music.unlock()
    const release = music.claim('meadow')
    settle()
    music.configure(false, 0.5)
    settle()
    expect(timers.size).toBe(0)
    expect(wired()).toHaveLength(0)

    music.configure(true, 0.5)
    settle()
    expect(timers.size).toBe(1)
    release()
    settle()
    expect(timers.size).toBe(0)
    expect(wired()).toHaveLength(0)
  })

  it('changes the volume without restarting the loop', () => {
    const { music, settle, audio } = setup()
    music.configure(true, 1)
    music.unlock()
    music.claim('map')
    settle()
    const loud = audio.context.buses[0]?.gain.value ?? 0
    music.configure(true, 0.25)
    settle()
    expect(audio.context.buses).toHaveLength(1)
    expect(audio.context.buses[0]?.gain.value).toBeCloseTo(loud / 4)
  })
})
