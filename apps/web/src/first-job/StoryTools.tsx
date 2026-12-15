import { Cat, Copy, Croissant, List, MessagesSquare, TrainFront, X } from 'lucide-react'
import { useRef, useState } from 'react'

import type { Locale } from '../lesson/types'
import { shop } from './orders'
import { emptyDesk, read, send, write } from './record'
import { say, start, type Step } from './story'
import { experiment } from './testing'

export function Contents({
  locale,
  pause,
  open,
}: {
  readonly locale: Locale
  readonly pause: () => void
  readonly open: (next: Step) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const t = say(locale)
  const title = t('お話を選ぶ', 'Choose a story')
  const shared = read(send(write(emptyDesk)), 'online')
  const chapters = [
    { Icon: Cat, name: t('もちの朝ごはん', 'Breakfast for Mochi'), first: start },
    {
      Icon: TrainFront,
      name: t('トンネルの中で', 'In the tunnel'),
      first: experiment(shared, { place: 'train' }),
    },
    { Icon: Croissant, name: t('パンの注文', 'Bread orders'), first: shop() },
    { Icon: MessagesSquare, name: t('AIへの聞き方', 'Questions for AI'), first: { at: 'finish' } },
  ] as const
  return (
    <>
      <button
        className="fj-flat"
        type="button"
        onClick={() => {
          pause()
          dialog.current?.showModal()
        }}
      >
        <List aria-hidden="true" />
        {title}
      </button>
      <dialog className="fj-contents" aria-label={title} ref={dialog}>
        <div>
          <h2>{title}</h2>
          <button className="fj-flat" type="button" onClick={() => dialog.current?.close()}>
            <X aria-hidden="true" />
            {t('閉じる', 'Close')}
          </button>
        </div>
        {chapters.map(({ Icon, name, first }) => (
          <button
            className="fj-hit"
            type="button"
            key={name}
            onClick={() => {
              dialog.current?.close()
              open(first)
            }}
          >
            <Icon aria-hidden="true" />
            {name}
          </button>
        ))}
      </dialog>
    </>
  )
}

export function Note({ locale, question }: { readonly locale: Locale; readonly question: string }) {
  const t = say(locale)
  const [status, setStatus] = useState<'ready' | 'copied' | 'select'>('ready')
  const prompt = useRef<HTMLParagraphElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(question.replaceAll('\n', locale === 'ja' ? '' : ' '))
      setStatus('copied')
    } catch {
      if (prompt.current) window.getSelection()?.selectAllChildren(prompt.current)
      setStatus('select')
    }
  }
  return (
    <div className="fj-note">
      <p className="fj-prompt" ref={prompt}>
        {question}
      </p>
      <button type="button" className="fj-flat" onClick={() => void copy()}>
        <Copy aria-hidden="true" />
        <span aria-live="polite">
          {status === 'ready'
            ? t('文をコピー', 'Copy question')
            : status === 'copied'
              ? t('コピーしました', 'Copied')
              : t('選んだ文をコピーしてね', 'Copy the selected text')}
        </span>
      </button>
    </div>
  )
}
