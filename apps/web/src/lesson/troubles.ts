import type { ActivityId } from './activities'
import type { Locale } from './types'

export const troubles: readonly {
  readonly id: string
  readonly text: Readonly<Record<Locale, string>>
  readonly lessons: readonly ActivityId[]
}[] = [
  {
    id: 'repeated-notice',
    text: {
      ja: '1回でいい通知が、何回も届く',
      en: 'A notice that should come once arrives again and again',
    },
    lessons: ['loop-notify', 'loop-scope'],
  },
  {
    id: 'lost-changes',
    text: {
      ja: 'アプリを開き直すと、さっきの変更が消えている',
      en: 'Changes are gone after reopening the app',
    },
    lessons: ['save'],
  },
  {
    id: 'stale-name',
    text: {
      ja: '名前を変えたのに、古い名前のままの所がある',
      en: 'You changed a name, but some places still show the old one',
    },
    lessons: ['variables', 'playground'],
  },
  {
    id: 'same-button',
    text: {
      ja: '同じボタンなのに、押すたびに結果がちがう',
      en: 'The same button gives a different result each time',
    },
    lessons: ['state'],
  },
  {
    id: 'stale-record',
    text: {
      ja: '保存した写真や記録に、最新の内容が入っていない',
      en: 'A saved photo or record is missing the latest change',
    },
    lessons: ['sequence', 'variables'],
  },
  {
    id: 'wrong-branch',
    text: {
      ja: 'ある状態のときだけ、思った動きにならない',
      en: 'It does the wrong thing only in one situation',
    },
    lessons: ['conditions', 'data-types'],
  },
  {
    id: 'ai-edge-case',
    text: {
      ja: 'AIに直してもらったら、前は動いていた場面がおかしくなった',
      en: 'After an AI fix, a case that used to work broke',
    },
    lessons: ['counterexample', 'debugging'],
  },
]
