import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

// Undefined follows the system's light or dark setting.
export type Theme = 'day' | 'night'
export type Settings = {
  readonly calm: boolean
  readonly sound: boolean
  readonly theme: Theme | undefined
}

// index.html reads the same key before the first paint, so a chosen theme never flashes.
const storageKey = 'nyanbit:settings'
const defaults: Settings = { calm: false, sound: false, theme: undefined }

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
    }
  } catch {
    return defaults
  }
}

export function useSettings(): [Settings, (change: Partial<Settings>) => void] {
  // Undefined until storage is read, so the page keeps what index.html applied until then.
  const [stored, setStored] = useState<Settings>()

  useEffect(() => {
    setStored(parseSettings(readStorage()))
  }, [])

  useEffect(() => {
    if (!stored) return
    const root = document.documentElement
    root.classList.toggle('calm', stored.calm)
    if (stored.theme) root.dataset['theme'] = stored.theme
    else delete root.dataset['theme']
  }, [stored])

  const update = useCallback((change: Partial<Settings>) => {
    setStored((current) => {
      const next = { ...(current ?? parseSettings(readStorage())), ...change }
      writeStorage(JSON.stringify(next))
      return next
    })
  }, [])

  return [stored ?? defaults, update]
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

const cueNotes: Record<Cue, readonly number[]> = {
  step: [660],
  correct: [660, 880, 1320],
  hint: [440, 370],
  meow: [740, 990, 620],
}

let audio: AudioContext | undefined

export function playCue(cue: Cue): void {
  if (typeof AudioContext === 'undefined') return
  audio ??= new AudioContext()
  const start = audio.currentTime
  cueNotes[cue].forEach((frequency, i) => {
    if (!audio) return
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    const at = start + i * 0.09
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(frequency, at)
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.12, at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16)
    osc.connect(gain).connect(audio.destination)
    osc.start(at)
    osc.stop(at + 0.18)
  })
}
