import { Download, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'

import { CatFace } from '../components/Cat'
import { OpenLocalFile } from '../components/OpenLocalFile'
import type { Locale } from '../lesson/types'
import { downloadHtml } from '../lib/portable'
import { useFocusAfterUpdate } from '../lib/useFocusAfterUpdate'
import { cardLimits, issue, testCard, type Card, type FieldTest, type Problem } from './card'
import { cardHtml, readCardFile } from './cardFile'
import type { ReadWith } from './demos'
import { useProject } from './project'

export function explain(problem: Problem, locale: Locale) {
  const ja = locale === 'ja'
  switch (problem) {
    case 'question':
      return ja ? '質問を1〜64文字で書こう。' : 'Write a question in 1–64 characters.'
    case 'empty':
      return ja
        ? '何も選ばないときの言葉を1〜36文字で書こう。'
        : 'Write a message for no choices in 1–36 characters.'
    case 'reply':
      return ja
        ? '答えの見出しを1〜28文字で書こう。'
        : 'Give the answer a heading in 1–28 characters.'
    case 'option':
      return ja ? '選択肢は一つずつ、1〜28文字で書こう。' : 'Give each option 1–28 characters.'
    case 'count':
      return ja ? '選択肢は2〜8個にしよう。' : 'Use 2–8 options.'
    case 'duplicate':
      return ja
        ? '同じ選択肢があるよ。「朝の受付」「夕方の受付」のように分けてみよう。'
        : 'Two choices look the same. Try labels like “Morning welcome” and “Evening welcome”.'
  }
}

type WithCard = { readonly locale: Locale; readonly card: Card }

export function Fields({
  card,
  locale,
  edit,
}: WithCard & {
  readonly edit: (next: Card) => void
}) {
  const ja = locale === 'ja'
  const group = useRef<HTMLFieldSetElement>(null)
  const afterUpdate = useFocusAfterUpdate()
  const focusOption = (index: number) =>
    afterUpdate(() => group.current?.querySelectorAll('input')[index]?.focus())
  const problem = issue(card)
  return (
    <div className="st-stack">
      <label className="st-field">
        {ja ? '質問' : 'Question'}
        <input
          type="text"
          autoComplete="off"
          value={card.question}
          placeholder={ja ? '例　何時に集まれる？' : 'When can we meet?'}
          maxLength={cardLimits.question * 2}
          onChange={(e) => edit({ ...card, question: e.target.value })}
        />
      </label>
      <fieldset className="st-edit-options" ref={group}>
        <legend>{ja ? '選択肢' : 'Choices'}</legend>
        {card.options.map((value, i) => (
          <div key={i}>
            <label>
              <span>{i + 1}</span>
              <input
                type="text"
                autoComplete="off"
                value={value}
                aria-label={ja ? `選択肢${i + 1}` : `Choice ${i + 1}`}
                maxLength={cardLimits.option * 2}
                onChange={(e) =>
                  edit({
                    ...card,
                    options: card.options.map((v, j) => (i === j ? e.target.value : v)),
                  })
                }
              />
            </label>
            {card.options.length > cardLimits.min && (
              <button
                type="button"
                className="nb-tool"
                aria-label={ja ? `選択肢${i + 1}を外す` : `Remove choice ${i + 1}`}
                onClick={() => {
                  edit({ ...card, options: card.options.filter((_, j) => i !== j) })
                  focusOption(Math.min(i, card.options.length - 2))
                }}
              >
                <Trash2 aria-hidden="true" size={17} />
              </button>
            )}
          </div>
        ))}
        {card.options.length < cardLimits.max && (
          <button
            className="nb-plain"
            type="button"
            onClick={() => {
              edit({ ...card, options: [...card.options, ''] })
              focusOption(card.options.length)
            }}
          >
            <Plus size={17} aria-hidden="true" />
            {ja ? '選択肢を足す' : 'Add a choice'}
          </button>
        )}
      </fieldset>
      <label className="st-field">
        {ja ? '答えの見出し' : 'Answer heading'}
        <input
          type="text"
          autoComplete="off"
          value={card.reply}
          maxLength={cardLimits.reply * 2}
          onChange={(e) => edit({ ...card, reply: e.target.value })}
        />
      </label>
      <label className="st-field">
        {ja ? '何も選ばなかったら？' : 'When nothing is checked'}
        <input
          type="text"
          autoComplete="off"
          value={card.empty}
          maxLength={cardLimits.empty * 2}
          onChange={(e) => edit({ ...card, empty: e.target.value })}
        />
      </label>
      {problem && (
        <p role="status" className={problem === 'duplicate' ? 'st-error' : 'st-caption'}>
          {explain(problem, locale)}
        </p>
      )}
    </div>
  )
}

export function Visit({
  card,
  locale,
  method,
  record,
  disabled = false,
  onEdit,
}: WithCard & {
  readonly method: ReadWith
  readonly record: (trial: FieldTest) => void
  readonly disabled?: boolean
  readonly onEdit?: () => void
}) {
  const ja = locale === 'ja'
  const [checked, setChecked] = useState<readonly number[]>([])
  function select(next: readonly number[]) {
    setChecked(next)
    onEdit?.()
  }
  return (
    <form
      className="st-visit"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault()
        record(testCard(card, method, checked, new FormData(e.currentTarget)))
      }}
    >
      <div>
        <CatFace mood="happy" />
        {ja ? 'おたずねカード' : 'Choice card'}
      </div>
      <fieldset>
        <legend>{card.question}</legend>
        <p>{ja ? 'いくつでも選べます' : 'Choose as many as you like'}</p>
        {card.options.map((option, i) => (
          <label key={option} className="st-tick">
            <input
              type="checkbox"
              value={option}
              checked={checked.includes(i)}
              name="answer"
              onChange={(e) =>
                select(e.target.checked ? [...checked, i] : checked.filter((id) => id !== i))
              }
            />
            {option}
          </label>
        ))}
      </fieldset>
      <div className="st-row">
        <button className="btn primary" type="submit" disabled={disabled}>
          {ja ? '答えを見せる' : 'Show my answer'}
        </button>
        <button className="nb-plain" type="button" onClick={() => select([])}>
          {ja ? '選び直す' : 'Clear choices'}
        </button>
      </div>
    </form>
  )
}

export function CardDownload({ card, locale }: WithCard) {
  const ja = locale === 'ja'
  const project = useProject()
  const [state, setState] = useState<'idle' | 'error' | 'sent'>('idle')
  function save() {
    try {
      const html = cardHtml(card, locale)
      downloadHtml(html, 'nyanbit-card.html')
      project.downloaded(card)
      setState('sent')
    } catch {
      setState('error')
    }
  }
  return (
    <section className="st-file">
      <h2>{ja ? 'カードを持ち帰る' : 'Take the card with you'}</h2>
      <p>
        {ja
          ? '質問と選択肢、答えの見出し、何も選ばないときの文が入ります。回答や試した記録は入りません。'
          : 'Includes your question, choices, heading and empty message. Answers and test notes stay out of the file.'}
      </p>
      <button type="button" className="btn nb-mint" onClick={save}>
        <Download size={18} aria-hidden="true" />
        {ja ? 'カードをファイルに保存' : 'Download my card'}
      </button>
      {state === 'error' && (
        <p role="alert" className="st-error">
          {ja
            ? 'ファイルを作れませんでした。編集内容はこの画面に残っています。'
            : 'Could not make a file. Your edits are still here.'}
        </p>
      )}
      {state === 'sent' && (
        <p role="status">
          {ja
            ? '閉じる前に nyanbit-card.html が保存できたか確かめよう。見つからなければもう一度保存してね。工房の「カードを開く」で編集できます。'
            : 'Before closing this tab, check for nyanbit-card.html. If it’s missing, save again. Choose “Open a card” in the studio to edit it.'}
        </p>
      )}
      <details>
        <summary>{ja ? 'ファイルのしくみ' : 'How the file works'}</summary>
        <p>
          {ja
            ? '工房では JavaScript が用紙を読みます。持ち帰るファイルでは CSS という見た目のルールで、印のついた答えだけを表示します。インターネットがなくても使えます。'
            : 'The studio reads the form with JavaScript. The portable file uses CSS display rules to reveal only checked answers. It works offline.'}
        </p>
      </details>
    </section>
  )
}

export function OpenCard({ locale }: { readonly locale: Locale }) {
  const { start } = useProject()
  const ja = locale === 'ja'
  const [failed, setFailed] = useState(false)
  return (
    <div>
      <OpenLocalFile
        label={ja ? 'カードのファイル' : 'Card file'}
        button={ja ? 'カードを開く' : 'Open a card'}
        className="nb-link"
        parse={readCardFile}
        open={(card) => start(card, true)}
        error={setFailed}
      />
      {failed && (
        <p role="alert" className="st-error">
          {ja
            ? '読み取れませんでした。工房で保存したカードのHTMLを選んでね。'
            : 'Choose the HTML card you downloaded from the studio.'}
        </p>
      )}
    </div>
  )
}
