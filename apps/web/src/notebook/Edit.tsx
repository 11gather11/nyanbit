import { Check, Trash2, X } from 'lucide-react'
import { useLayoutEffect, useId, useRef, useState, type ReactNode } from 'react'

import type { Locale } from '../lesson/types'
import { label, limits, type Change, type Item } from './model'
import { readStamp, stampHint, stampLine } from './stamp'

export function Dialog({
  locale,
  title,
  close,
  children,
}: {
  readonly locale: Locale
  readonly title: string
  readonly close: () => void
  readonly children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useLayoutEffect(() => {
    const node = ref.current
    node?.showModal()
    const field = node?.querySelector('input[type=text]')
    if (field instanceof HTMLInputElement) field.select()
    return () => node?.close()
  }, [])
  return (
    <dialog ref={ref} className="nb-dialog" aria-labelledby={id} onCancel={close}>
      <header>
        <h2 id={id}>{title}</h2>
        <button
          type="button"
          className="nb-tool"
          aria-label={locale === 'ja' ? '閉じる' : 'Close'}
          onClick={close}
        >
          <X size={21} aria-hidden="true" />
        </button>
      </header>
      {children}
    </dialog>
  )
}

export type Editor =
  | { readonly kind: 'title'; readonly title: string }
  | { readonly kind: 'rename'; readonly item: Item }
  | { readonly kind: 'add' }
  | { readonly kind: 'stamp'; readonly stamp: string }

export function Edit({
  locale,
  editor,
  apply,
  close,
}: {
  readonly locale: Locale
  readonly editor: Editor
  readonly apply: (action: Change) => void
  readonly close: () => void
}) {
  const ja = locale === 'ja'
  const [text, setText] = useState(() => {
    switch (editor.kind) {
      case 'add':
        return ''
      case 'rename':
        return editor.item.name
      case 'title':
        return editor.title
      case 'stamp':
        return editor.stamp
    }
  })
  const [line, setLine] = useState<string>()
  const source = line ?? stampLine(text.trim())
  const preview = editor.kind === 'stamp' ? readStamp(source) : undefined
  const [error, setError] = useState('')
  const id = useId()
  const limit =
    editor.kind === 'title' ? limits.title : editor.kind === 'stamp' ? limits.stamp : limits.name
  const title = {
    title: ja ? 'メモの名前を変える' : 'Rename your list',
    rename: ja ? '項目を変える' : 'Edit item',
    add: ja ? '項目を追加する' : 'Add an item',
    stamp: ja ? '印の言葉を変える' : 'Change the label',
  }[editor.kind]
  const field = {
    title: ja ? 'メモの名前' : 'List name',
    rename: ja ? '項目の名前' : 'Item name',
    add: ja ? '覚えておきたいもの' : 'What do you want to remember?',
    stamp:
      line === undefined ? (ja ? '印の言葉' : 'Label') : ja ? '自分で書く1行' : 'Write one line',
  }[editor.kind]
  function submit(action: Change) {
    apply(action)
    close()
  }
  function update() {
    if (preview) {
      if (!preview.ok) {
        if (line !== undefined) return setError(stampHint(preview.error, locale))
        return setError(
          ja
            ? `印の言葉は1〜${limits.stamp}文字で書いてください。`
            : `Enter a label of 1–${limits.stamp} characters.`,
        )
      }
      return submit({ type: 'stamp', stamp: preview.value })
    }
    const value = label(text, limit)
    if (!value)
      return setError(
        ja ? `名前は1〜${limit}文字で書いてください。` : `Enter a name of 1–${limit} characters.`,
      )
    switch (editor.kind) {
      case 'add':
        return submit({ type: 'add', name: value })
      case 'rename':
        return submit({ type: 'rename', id: editor.item.id, name: value })
      case 'title':
        return submit({ type: 'title', title: value })
    }
  }

  return (
    <Dialog title={title} locale={locale} close={close}>
      <form
        className="nb-form"
        onSubmit={(e) => {
          e.preventDefault()
          update()
        }}
      >
        {editor.kind === 'stamp' && (
          <>
            <p>
              {ja
                ? 'stamp は印の言葉。変えると、前につけた印も変わります。'
                : 'stamp holds the words on each checkmark. Changing it updates earlier checks too.'}
            </p>
            <div className="nb-switch" role="group" aria-label={ja ? '書き方' : 'Edit mode'}>
              <button
                type="button"
                aria-pressed={line === undefined}
                onClick={() => {
                  if (line === undefined) return
                  const result = readStamp(line)
                  if (result.ok) setText(result.value)
                  setLine(undefined)
                  setError('')
                }}
              >
                {ja ? '言葉だけ' : 'Words only'}
              </button>
              <button
                type="button"
                aria-pressed={line !== undefined}
                onClick={() => {
                  setLine(source)
                  setError('')
                }}
              >
                {ja ? '1行ぜんぶ' : 'Whole line'}
              </button>
            </div>
          </>
        )}
        <label htmlFor={id}>{field}</label>
        <input
          id={id}
          type="text"
          value={line ?? text}
          autoComplete="off"
          autoCapitalize={line === undefined ? 'sentences' : 'none'}
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            if (line === undefined) setText(e.target.value)
            else setLine(e.target.value)
            setError('')
          }}
        />
        {editor.kind === 'stamp' && (
          <div className="nb-hint">
            {line === undefined ? (
              <code>{source}</code>
            ) : (
              <p>
                {ja
                  ? 'ここでは JavaScript の印を変える1行だけを読み取ります。'
                  : 'This reads just one JavaScript assignment.'}{' '}
                <code>{stampLine(editor.stamp)}</code>
              </p>
            )}
            <div className="nb-preview">
              {ja ? '印の見本' : 'Preview'}
              {preview?.ok ? (
                <strong className="nb-stamp">{preview.value}</strong>
              ) : (
                <span>{ja ? '書きかけ' : 'Editing'}</span>
              )}
            </div>
          </div>
        )}
        {error && (
          <p role="alert" className="nb-error" id={`${id}-error`}>
            {error}
          </p>
        )}
        <div className="nb-row">
          <button className="btn primary" type="submit">
            <Check aria-hidden="true" size={18} />
            {editor.kind === 'add'
              ? ja
                ? '追加する'
                : 'Add'
              : editor.kind === 'stamp'
                ? ja
                  ? 'メモに反映'
                  : 'Apply this line'
                : ja
                  ? '変更する'
                  : 'Apply'}
          </button>
          {editor.kind === 'rename' && (
            <button
              className="nb-plain nb-danger"
              type="button"
              onClick={() => submit({ type: 'remove', id: editor.item.id })}
            >
              <Trash2 aria-hidden="true" size={16} />
              {ja ? '項目を削除' : 'Delete item'}
            </button>
          )}
        </div>
      </form>
    </Dialog>
  )
}
