import { useEffect } from 'react'

import { audioContext, type Settings } from './settings'

export const musicAreas = ['meadow', 'trail', 'forest', 'map'] as const
export type MusicArea = (typeof musicAreas)[number]

// MIDI note numbers. A loop is four bars of eight steps; 0 in a melody is a rest.
type Track = {
  readonly bpm: number
  readonly chords: readonly [Chord, Chord, Chord, Chord]
  readonly melody: readonly number[]
}
type Chord = readonly number[]

// Original loops, written for Nyanbit: slow, soft square and triangle voices through a low-pass.
export const tracks: Readonly<Record<MusicArea, Track>> = {
  meadow: {
    bpm: 92,
    chords: [
      [60, 64, 67, 71],
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [55, 59, 62, 65],
    ],
    melody: [
      72, 0, 76, 0, 79, 0, 76, 74, 72, 0, 0, 69, 72, 0, 0, 0, 69, 0, 72, 0, 77, 0, 76, 72, 74, 0,
      71, 0, 67, 0, 0, 0,
    ],
  },
  trail: {
    bpm: 88,
    chords: [
      [53, 57, 60, 64],
      [55, 60, 64, 67],
      [57, 60, 62, 65],
      [58, 62, 65, 69],
    ],
    melody: [
      77, 0, 76, 0, 72, 0, 69, 0, 72, 0, 0, 0, 67, 0, 0, 0, 69, 0, 72, 0, 74, 0, 72, 69, 70, 0, 69,
      0, 65, 0, 0, 0,
    ],
  },
  forest: {
    bpm: 80,
    chords: [
      [57, 60, 64, 67],
      [53, 57, 60, 62],
      [55, 59, 62, 67],
      [55, 59, 60, 64],
    ],
    melody: [
      76, 0, 0, 72, 0, 0, 74, 0, 69, 0, 0, 0, 0, 0, 0, 0, 71, 0, 74, 0, 79, 0, 0, 77, 76, 0, 0, 0,
      72, 0, 0, 0,
    ],
  },
  map: {
    bpm: 100,
    chords: [
      [55, 59, 62, 67],
      [55, 59, 64, 67],
      [55, 60, 64, 67],
      [54, 57, 62, 66],
    ],
    melody: [
      71, 0, 74, 0, 79, 0, 78, 0, 76, 0, 0, 74, 71, 0, 0, 0, 72, 0, 76, 0, 79, 0, 76, 72, 74, 0, 0,
      0, 78, 0, 74, 0,
    ],
  },
}

const stepsPerBar = 8
const lookahead = 0.25
const tickMs = 60
const fadeSeconds = 0.4
// Music sits well under the sound effects even at full volume.
const musicLevel = 0.32

type MusicContext = Pick<
  BaseAudioContext,
  'currentTime' | 'destination' | 'createGain' | 'createOscillator' | 'createBiquadFilter'
> & { readonly state: AudioContextState; resume(): Promise<void> }

export type MusicEnv = {
  readonly context: () => MusicContext | undefined
  // Starts a repeating timer and returns what stops it.
  readonly every: (run: () => void, ms: number) => () => void
  readonly after: (run: () => void, ms: number) => void
  // Runs once the current synchronous work is done.
  readonly soon: (run: () => void) => void
  readonly playing?: (area: MusicArea | undefined) => void
}

export type Music = {
  // Asks for an area's loop while a page shows it. Returns what gives the claim back.
  readonly claim: (area: MusicArea) => () => void
  readonly configure: (enabled: boolean, volume: number) => void
  // Call from inside a click or key press: browsers only start sound after one.
  readonly unlock: () => void
  readonly setHidden: (hidden: boolean) => void
}

type Playing = {
  readonly area: MusicArea
  readonly bus: GainNode
  readonly stop: () => void
}

export function createMusic(env: MusicEnv): Music {
  // Every live claim, latest last. React may claim, give back and claim again in one commit.
  const claims: MusicArea[] = []
  let enabled = false
  let volume = 0.5
  let unlocked = false
  let hidden = false
  let playing: Playing | undefined
  let pending = false

  // Changes only settle here, after the current commit, so a claim given back and taken again
  // in the same commit (Strict Mode, or two pages of one area) leaves the loop running untouched.
  const settle = () => {
    pending = false
    const want = enabled && unlocked && !hidden ? claims.at(-1) : undefined
    if (playing && playing.area === want) {
      ramp(playing.bus, volume * musicLevel, 0.08)
      return
    }
    playing?.stop()
    playing = want && start(want)
    env.playing?.(playing?.area)
  }

  const schedule = () => {
    if (pending) return
    pending = true
    env.soon(settle)
  }

  const start = (area: MusicArea): Playing | undefined => {
    const context = env.context()
    if (!context) return undefined
    const bus = context.createGain()
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 2200
    bus.gain.value = 0
    bus.connect(filter).connect(context.destination)
    ramp(bus, volume * musicLevel, fadeSeconds)

    const track = tracks[area]
    const stepSeconds = 60 / track.bpm / 2
    const loop = track.chords.length * stepsPerBar
    let step = 0
    let at = context.currentTime + 0.06
    const fill = () => {
      while (at < context.currentTime + lookahead) {
        playStep(context, bus, track, step, at, stepSeconds)
        at += stepSeconds
        step = (step + 1) % loop
      }
    }
    fill()
    const stopTimer = env.every(fill, tickMs)
    return {
      area,
      bus,
      stop: () => {
        stopTimer()
        ramp(bus, 0, 0.12)
        // Notes already scheduled past the fade go nowhere once the chain is cut.
        env.after(() => filter.disconnect(), 300)
      },
    }
  }

  return {
    claim: (area) => {
      claims.push(area)
      schedule()
      let given = false
      return () => {
        if (given) return
        given = true
        claims.splice(claims.lastIndexOf(area), 1)
        schedule()
      }
    },
    configure: (on, level) => {
      if (enabled === on && volume === level) return
      enabled = on
      volume = level
      schedule()
    },
    unlock: () => {
      const context = env.context()
      if (!context) return
      if (context.state === 'suspended') void context.resume()
      if (unlocked) return
      unlocked = true
      schedule()
    },
    setHidden: (value) => {
      if (hidden === value) return
      hidden = value
      schedule()
    },
  }
}

function ramp(gain: GainNode, to: number, seconds: number) {
  const now = gain.context.currentTime
  gain.gain.cancelScheduledValues(now)
  gain.gain.setValueAtTime(gain.gain.value, now)
  gain.gain.linearRampToValueAtTime(to, now + seconds)
}

function playStep(
  context: MusicContext,
  bus: GainNode,
  track: Track,
  step: number,
  at: number,
  stepSeconds: number,
) {
  const chord = track.chords[Math.floor(step / stepsPerBar)] ?? track.chords[0]
  const beat = step % stepsPerBar
  const root = chord[0] ?? 60
  if (beat === 0) tone(context, bus, root - 24, at, stepSeconds * 3, 'triangle', 0.16)
  if (beat === 4) tone(context, bus, root - 12, at, stepSeconds * 2, 'triangle', 0.12)
  const arp = chord[beat % chord.length]
  if (arp !== undefined) tone(context, bus, arp, at, stepSeconds * 0.9, 'square', 0.035)
  const lead = track.melody[step] ?? 0
  if (lead > 0) tone(context, bus, lead, at, stepSeconds * 1.7, 'square', 0.07)
}

function tone(
  context: MusicContext,
  bus: GainNode,
  note: number,
  at: number,
  seconds: number,
  type: OscillatorType,
  level: number,
) {
  const osc = context.createOscillator()
  const gain = context.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(440 * 2 ** ((note - 69) / 12), at)
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(level, at + 0.01)
  gain.gain.exponentialRampToValueAtTime(level * 0.25, at + seconds * 0.8)
  gain.gain.linearRampToValueAtTime(0, at + seconds)
  osc.connect(gain).connect(bus)
  osc.start(at)
  osc.stop(at + seconds + 0.02)
}

const browserMusic: Music | undefined =
  typeof window === 'undefined'
    ? undefined
    : createMusic({
        context: audioContext,
        every: (run, ms) => {
          const id = setInterval(run, ms)
          return () => clearInterval(id)
        },
        after: (run, ms) => void setTimeout(run, ms),
        soon: (run) => queueMicrotask(run),
        // What plays, for anyone checking from outside: an empty value is silence.
        playing: (area) => {
          document.documentElement.dataset['music'] = area ?? ''
        },
      })

/** Unlocks music from inside a user gesture, such as switching it on. */
export function unlockMusic(): void {
  browserMusic?.unlock()
}

/** Plays `area`'s loop while the calling page is shown and music is on. */
export function useMusic(area: MusicArea, settings: Settings): void {
  useEffect(() => browserMusic?.claim(area), [area])

  useEffect(() => {
    browserMusic?.configure(settings.music, settings.musicVolume)
  }, [settings.music, settings.musicVolume])

  useEffect(() => {
    const music = browserMusic
    if (!music || !settings.music) return
    const onGesture = () => music.unlock()
    const onVisibility = () => music.setHidden(document.visibilityState === 'hidden')
    onVisibility()
    addEventListener('pointerdown', onGesture, true)
    addEventListener('keydown', onGesture, true)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      removeEventListener('pointerdown', onGesture, true)
      removeEventListener('keydown', onGesture, true)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [settings.music])
}
