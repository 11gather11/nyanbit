import { useCallback, useEffect, useState } from 'react'

export type Settings = { readonly calm: boolean; readonly sound: boolean }

const storageKey = 'nyanbit:settings'
const defaults: Settings = { calm: false, sound: false }

export function parseSettings(raw: string | null): Settings {
  if (!raw) return defaults
  try {
    const value: unknown = JSON.parse(raw)
    if (typeof value !== 'object' || value === null) return defaults
    const record = value as Record<string, unknown>
    return { calm: record['calm'] === true, sound: record['sound'] === true }
  } catch {
    return defaults
  }
}

/** Starts from the defaults so the first client render matches the prerendered HTML. */
export function useSettings(): [Settings, (change: Partial<Settings>) => void] {
  const [settings, setSettings] = useState(defaults)

  useEffect(() => {
    setSettings(parseSettings(readStorage()))
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('calm', settings.calm)
  }, [settings.calm])

  const update = useCallback((change: Partial<Settings>) => {
    setSettings((current) => {
      const next = { ...current, ...change }
      writeStorage(JSON.stringify(next))
      return next
    })
  }, [])

  return [settings, update]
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
