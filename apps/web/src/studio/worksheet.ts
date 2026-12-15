import { useState } from 'react'

import type { Locale } from '../lesson/types'
import { downloadText } from '../lib/portable'
import { useWarnOnClose } from '../lib/useWarnOnClose'

export const steps = [
  {
    title: { ja: '困っていることを一つ選ぶ', en: 'Pick one problem' },
    fields: [
      { id: 'goal', ja: 'どんなときに、誰が困る？', en: 'Who has trouble doing what?' },
      { id: 'limit', ja: '今回はしないこと', en: 'What can wait?' },
    ],
  },
  {
    title: { ja: '違いが出そうな場面を試す', en: 'Try a case that might surprise you' },
    fields: [
      { id: 'action', ja: 'どんな操作をする？', en: 'What will you try?' },
      { id: 'want', ja: 'どうなってほしい？', en: 'What should happen?' },
      { id: 'got', ja: '実際にはどうなった？', en: 'What did you see?' },
      {
        id: 'choice',
        ja: '変える？ そのままにする？ そう思った理由は？',
        en: 'Change it, keep it or wait? Why?',
      },
    ],
  },
  {
    title: { ja: '使った人と振り返る', en: 'Check with the person using it' },
    fields: [
      {
        id: 'again',
        ja: '同じ操作をもう一度すると？',
        en: 'What happens if you repeat those steps?',
      },
      {
        id: 'still',
        ja: '前にできた操作も、もう一度試すと？',
        en: 'Try something that worked before. Does it still work?',
      },
      {
        id: 'who',
        ja: '誰が試して、何が楽になった？',
        en: 'Who tried it? What, if anything, got easier?',
      },
      { id: 'next', ja: '次に確かめたいこと', en: 'What will you check next?' },
    ],
  },
] as const

type Key = (typeof steps)[number]['fields'][number]['id']
type Notes = Partial<Record<Key, string>>

export function useTrial() {
  const [notes, set] = useState<Notes>({})
  const [saved, remember] = useState<Notes>({})
  const started = Object.values(notes).some(Boolean)
  const dirty = started && steps.some((s) => s.fields.some(({ id }) => notes[id] !== saved[id]))
  useWarnOnClose(dirty)

  function save(locale: Locale) {
    const lines = [locale === 'ja' ? 'Nyanbit　わたしの実験シート' : 'Nyanbit · My experiment']
    for (const [i, step] of steps.entries()) {
      lines.push('', `${i + 1}. ${step.title[locale]}`)
      for (const field of step.fields) {
        lines.push('', field[locale], notes[field.id]?.trim() || '____________________________')
      }
    }
    downloadText(lines.join('\n') + '\n', 'nyanbit-trial.txt')
    remember(notes)
  }
  return {
    notes,
    started,
    dirty,
    save,
    write: (id: Key, value: string) => set((previous) => ({ ...previous, [id]: value })),
    clear() {
      set({})
      remember({})
    },
  }
}
