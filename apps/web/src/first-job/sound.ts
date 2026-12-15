import { useCallback, useEffect, useRef, useState } from 'react'

import type { Locale } from '../lesson/types'
import { audioContext, playCue, silenceCue, type Cue } from '../settings'
import recordings from './recordings.json'

type Sound = 'silent' | 'chime' | 'voice' | 'unavailable'
type Clip = { readonly file: string; readonly words: string }
const japanese: Readonly<Record<string, Clip | undefined>> = recordings

function voiceFor(locale: Locale) {
  if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined')
    return
  const local = speechSynthesis
    .getVoices()
    .filter((v) => v.localService && v.lang.split(/[-_]/)[0]?.toLowerCase() === locale)
  return local.find((v) => v.default) ?? local[0]
}

function source(clip: Clip) {
  const local = document.getElementById(`voice-${clip.file}`)
  return local instanceof HTMLTemplateElement
    ? local.content.textContent
    : `/first-job/${clip.file}`
}

export function useStoryAudio(locale: Locale) {
  const [sound, setSound] = useState<Sound>('silent')
  const stop = useRef<(() => void) | undefined>(undefined)
  const quiet = useCallback(() => {
    stop.current?.()
    stop.current = undefined
    silenceCue()
  }, [])
  useEffect(() => {
    try {
      if (locale === 'en') voiceFor(locale)
    } catch {}
    function hidden() {
      if (document.hidden) quiet()
    }
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', quiet)
    return () => {
      window.removeEventListener('pagehide', quiet)
      document.removeEventListener('visibilitychange', hidden)
      quiet()
    }
  }, [locale, quiet])

  function play(text: string, cue: Cue, enabled = sound !== 'silent') {
    quiet()
    if (!enabled) return
    let fallback: Sound = 'unavailable'
    try {
      const context = audioContext()
      if (context) {
        if (context.state === 'suspended') void context.resume().catch(() => {})
        playCue(cue, 0.45)
        fallback = 'chime'
      }
    } catch {}
    const clip = locale === 'ja' ? japanese[text] : undefined

    function speak() {
      try {
        const voice = voiceFor(locale)
        if (voice) {
          const part = new SpeechSynthesisUtterance(
            clip?.words ?? text.replaceAll('AI', locale === 'ja' ? 'エーアイ' : 'A I'),
          )
          part.voice = voice
          part.lang = voice.lang
          part.rate = 0.96
          const cancel = () => speechSynthesis.cancel()
          stop.current = cancel
          part.onerror = () => {
            if (stop.current === cancel) setSound(fallback)
          }
          part.onend = () => {
            if (stop.current === cancel) stop.current = undefined
          }
          setSound('voice')
          speechSynthesis.speak(part)
          return
        }
      } catch {}
      setSound(fallback)
    }
    if (!clip || typeof Audio === 'undefined') {
      speak()
      return
    }
    try {
      const audio = new Audio(source(clip))
      const cancel = () => audio.pause()
      function failed() {
        if (stop.current !== cancel) return
        stop.current = undefined
        speak()
      }
      stop.current = cancel
      audio.onerror = failed
      audio.onended = () => {
        if (stop.current === cancel) stop.current = undefined
      }
      setSound('voice')
      void audio.play().catch(failed)
    } catch {
      speak()
    }
  }
  function toggle(text: string) {
    if (sound === 'silent' || sound === 'unavailable') play(text, 'meow', true)
    else {
      quiet()
      setSound('silent')
    }
  }
  return { sound, play, toggle, quiet }
}
