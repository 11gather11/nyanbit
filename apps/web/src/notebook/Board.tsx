import { Check, Pencil, Plus, Undo2 } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import type { Locale } from '../lesson/types'
import type { Editor } from './Edit'
import { allMarked, limits, visibleItems, type Item, type Notebook } from './model'

export function Board({
  locale,
  book,
  edit,
  toggle,
  undo,
  clear,
  showAll,
  onView,
  notice,
}: {
  readonly locale: Locale
  readonly book: Notebook
  readonly edit?: ((editor: Editor) => void) | undefined
  readonly toggle: (item: Item) => void
  readonly undo?: (() => void) | undefined
  readonly clear?: (() => void) | undefined
  readonly showAll: boolean
  readonly onView: (all: boolean) => void
  readonly notice: string
}) {
  const ja = locale === 'ja'
  const titleId = useId()
  const visible = visibleItems(book, showAll)
  const remaining = book.items.filter((item) => !item.marked).length
  const allButton = useRef<HTMLButtonElement>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <section className="nb-paper" aria-labelledby={titleId}>
      <div className="nb-paper-title">
        <h2 id={titleId}>{book.title}</h2>
        {edit && (
          <button
            className="nb-tool"
            type="button"
            aria-label={ja ? 'メモの名前を変える' : 'Rename list'}
            onClick={() => edit({ kind: 'title', title: book.title })}
          >
            <Pencil size={18} aria-hidden="true" />
          </button>
        )}
      </div>
      {book.hideMarked && (
        <div className="nb-switch" role="group" aria-label={ja ? '見たい項目' : 'Items to show'}>
          <button type="button" aria-pressed={!showAll} onClick={() => onView(false)}>
            {ja ? '残り' : 'Left'} <span>{remaining}</span>
          </button>
          <button type="button" aria-pressed={showAll} onClick={() => onView(true)} ref={allButton}>
            {ja ? '全部' : 'All'} <span>{book.items.length}</span>
          </button>
        </div>
      )}
      {visible.length ? (
        <ul className="nb-list">
          {visible.map((item) => (
            <li key={item.id}>
              <button
                className="nb-check"
                type="button"
                role="checkbox"
                aria-checked={item.marked}
                onClick={(event) => {
                  if (book.hideMarked && !showAll)
                    allButton.current?.focus({
                      preventScroll: !event.currentTarget.matches(':focus-visible'),
                    })
                  toggle(item)
                }}
              >
                <span className="nb-box">
                  {item.marked && <Check size={20} strokeWidth={3} aria-hidden="true" />}
                </span>
                <span>{item.name}</span>
                {item.marked && <strong className="nb-stamp">{book.stamp}</strong>}
              </button>
              {edit && (
                <button
                  className="nb-tool"
                  type="button"
                  aria-label={ja ? `${item.name}を編集` : `Edit ${item.name}`}
                  onClick={() => edit({ kind: 'rename', item })}
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : book.items.length > 0 ? (
        <p className="nb-empty">
          {ja
            ? '残りはありません。「全部」で印を見返せます。'
            : 'Nothing left. Choose All to see your checkmarks.'}
        </p>
      ) : (
        <p className="nb-empty">{ja ? 'まだ何もありません。' : 'Your list is empty.'}</p>
      )}
      {book.finish && allMarked(book.items.map((item) => item.marked)) && (
        <p className="nb-finished" role="status">
          {book.finish}
        </p>
      )}
      {edit &&
        (book.items.length < limits.items ? (
          <button className="nb-add" type="button" onClick={() => edit({ kind: 'add' })}>
            <Plus size={19} aria-hidden="true" />
            {ja ? '項目を追加' : 'Add an item'}
          </button>
        ) : (
          <p className="nb-hint">
            {ja
              ? `1枚のメモに書けるのは${limits.items}件までです。`
              : `A list holds up to ${limits.items} items.`}
          </p>
        ))}
      <div className="nb-paper-status">
        <p role="status">{notice}</p>
        {undo && (
          <button className="nb-plain" type="button" onClick={undo}>
            <Undo2 size={16} aria-hidden="true" />
            {ja ? '元に戻す' : 'Undo'}
          </button>
        )}
      </div>
      {clear && remaining < book.items.length && (
        <div className="nb-row">
          {confirmClear ? (
            <>
              <button
                className="nb-plain nb-danger"
                type="button"
                onClick={() => {
                  clear()
                  setConfirmClear(false)
                }}
              >
                {ja ? 'すべての印を外す' : 'Clear all checkmarks'}
              </button>
              <button className="nb-plain" type="button" onClick={() => setConfirmClear(false)}>
                {ja ? 'やめる' : 'Cancel'}
              </button>
            </>
          ) : (
            <button type="button" className="nb-plain" onClick={() => setConfirmClear(true)}>
              {ja ? '印をリセット…' : 'Reset checks…'}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
