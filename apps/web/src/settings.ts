import { useEffect, useSyncExternalStore } from 'react'

// Undefined follows the system's light or dark setting.
export type Theme = 'day' | 'night'
export type Settings = {
  readonly calm: boolean
  readonly sound: boolean
  readonly theme: Theme | undefined
  readonly music: boolean
  // Both from 0 to 1.
  readonly musicVolume: number
  readonly sfxVolume: number
}

// index.html reads the same key before the first paint, so a chosen theme never flashes.
const storageKey = 'nyanbit:settings'
const defaults: Settings = {
  calm: false,
  sound: false,
  theme: undefined,
  music: false,
  musicVolume: 0.5,
  sfxVolume: 1,
}

export function parseSettings(raw: string | null): Settings {
  if (!raw) return defaults
  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return defaults
    const record = value as Record<string, unknown>
    const theme = record['theme']
    return {
      calm: record['calm'] === true,
      sound: record['sound'] === true,
      theme: theme === 'day' || theme === 'night' ? theme : undefined,
      music: record['music'] === true,
      musicVolume: volume(record['musicVolume'], defaults.musicVolume),
      sfxVolume: volume(record['sfxVolume'], defaults.sfxVolume),
    }
  } catch {
    return defaults
  }
}

function volume(value: unknown, fallback: number): number {
  return typeof value === 'number' && value >= 0 && value <= 1 ? value : fallback
}

// One copy per page load, shared by every component, so a page that mounts mid-visit starts from
// the stored settings instead of the defaults.
let current: Settings | undefined
const listeners = new Set<() => void>()

function load(): Settings {
  current ??= parseSettings(readStorage())
  return current
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return
    current = parseSettings(readStorage())
    onChange()
  }
  addEventListener('storage', onStorage)
  return () => {
    listeners.delete(onChange)
    removeEventListener('storage', onStorage)
  }
}

function updateSettings(change: Partial<Settings>): void {
  if (change.sound === false) silenceCue()
  current = { ...load(), ...change }
  writeStorage(JSON.stringify(current))
  for (const listener of listeners) listener()
}

export function useSettings(): [Settings, (change: Partial<Settings>) => void] {
  // The prerendered page used the defaults; index.html already applied the stored theme before paint.
  const settings = useSyncExternalStore(subscribe, load, () => defaults)

  useEffect(() => {
    // The stored value, not the rendered one: hydration first renders the defaults.
    const { calm, theme } = load()
    const root = document.documentElement
    root.classList.toggle('calm', calm)
    if (theme) root.dataset['theme'] = theme
    else delete root.dataset['theme']
  }, [settings])

  return [settings, updateSettings]
}

const nightQuery = '(prefers-color-scheme: dark)'

function subscribeNight(onChange: () => void) {
  const query = matchMedia(nightQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export function useShownTheme(theme: Theme | undefined): Theme {
  const systemNight = useSyncExternalStore(
    subscribeNight,
    () => matchMedia(nightQuery).matches,
    () => false,
  )
  return theme ?? (systemNight ? 'night' : 'day')
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

function writeStorage(value: string): void {
  try {
    localStorage.setItem(storageKey, value)
  } catch {
    // Private windows may refuse storage; the setting still applies for this visit.
  }
}

export type Cue = 'step' | 'correct' | 'hint' | 'meow'

type Note = readonly [hz: number, durationMs: number, endHz?: number]

const cueNotes: Record<Cue, readonly Note[]> = {
  step: [[659, 60, 880]],
  correct: [
    [523, 72],
    [659, 72],
    [784, 88],
    [1047, 175],
  ],
  hint: [
    [440, 95],
    [330, 140],
  ],
  meow: [
    [494, 75, 831],
    [831, 155, 415],
  ],
}

let audio: AudioContext | undefined
let active: GainNode | undefined

// One context for sound effects and music. Undefined where the browser has no Web Audio.
export function audioContext(): AudioContext | undefined {
  if (typeof AudioContext === 'undefined') return undefined
  return (audio ??= new AudioContext())
}

export function silenceCue() {
  if (!active) return
  const now = active.context.currentTime
  active.gain.setValueAtTime(active.gain.value, now)
  active.gain.linearRampToValueAtTime(0, now + 0.006)
  active = undefined
}

export function playCue(cue: Cue, volume = defaults.sfxVolume): void {
  const context = audioContext()
  if (!context || volume === 0) return
  silenceCue()
  const output = context.createGain()
  output.gain.value = volume
  output.connect(context.destination)
  active = output
  let at = context.currentTime
  for (const [frequency, duration, endHz] of cueNotes[cue]) {
    const osc = context.createOscillator()
    const gain = context.createGain()
    const end = at + duration / 1000
    osc.type = 'square'
    osc.frequency.setValueAtTime(frequency, at)
    if (endHz) osc.frequency.exponentialRampToValueAtTime(endHz, end)
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(cue === 'hint' ? 0.035 : 0.055, at + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.018, end - 0.012)
    gain.gain.linearRampToValueAtTime(0, end)
    osc.connect(gain).connect(output)
    osc.start(at)
    osc.stop(end)
    at = end
  }
}
