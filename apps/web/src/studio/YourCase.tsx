import { useState } from 'react'

import type { Locale } from '../lesson/types'
import { setupFor, type Given, type TestCase } from './another'

type Props = {
  readonly locale: Locale
  readonly initial: Given
  readonly busy: boolean
  readonly edited: () => void
  readonly run: (input: TestCase) => void
}

export function YourCase({ locale, initial, busy, edited, run }: Props) {
  const ja = locale === 'ja'
  const [given, set] = useState(initial)
  const [guess, predict] = useState('')
  function write(next: Given) {
    edited()
    set(next)
  }
  const setup = setupFor(
    given.kind === 'list' ? { ...given, value: given.value.filter(Boolean) } : given,
  )
  return (
    <details className="st-custom st-interactive">
      <summary>{ja ? '自分で場面を作る' : 'Make your own case'}</summary>
      <div className="st-stack">
        <p>
          {ja
            ? '一つ変えたら、どんな答えが出そう？ 架空の言葉で試そう。'
            : 'What might change if you try a different input? Use made-up examples.'}
        </p>
        {given.kind === 'word' && (
          <label className="st-field">
            {ja ? '試す言葉' : 'Word to try'}
            <input
              type="text"
              value={given.value}
              disabled={busy}
              onChange={(e) => write({ ...given, value: e.target.value })}
              autoComplete="off"
            />
          </label>
        )}
        {given.kind === 'list' && (
          <label className="st-field">
            {ja ? '1行に一つ。空の行は数えません' : 'One entry per line. Blank lines are skipped.'}
            <textarea
              rows={3}
              disabled={busy}
              value={given.value.join('\n')}
              onChange={(e) => write({ ...given, value: e.target.value.split('\n') })}
              autoComplete="off"
            />
          </label>
        )}
        {given.kind === 'view' && (
          <div className="st-row">
            <label>
              <input
                type="checkbox"
                checked={given.all}
                disabled={busy}
                onChange={(e) => write({ ...given, all: e.target.checked })}
              />
              {ja ? '「全部」を開く' : 'Show all'}
            </label>
            <label>
              <input
                type="checkbox"
                checked={given.read}
                disabled={busy}
                onChange={(e) => write({ ...given, read: e.target.checked })}
              />
              {ja ? '読んだ本' : 'Already read'}
            </label>
          </div>
        )}
        {given.kind === 'replies' && (
          <div className="st-row">
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => write({ ...given, value: [...given.value, true] })}
            >
              {ja ? '「はい」を足す' : 'Add a yes'}
            </button>
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => write({ ...given, value: [...given.value, false] })}
            >
              {ja ? '「いいえ」を足す' : 'Add a no'}
            </button>
            <button
              type="button"
              className="nb-plain"
              disabled={busy || !given.value.length}
              onClick={() => write({ ...given, value: [] })}
            >
              {ja ? '返事を空にする' : 'Clear replies'}
            </button>
          </div>
        )}
        <pre className="st-source" aria-live="polite">
          <code>{setup}</code>
        </pre>
        <label className="st-field">
          {ja ? '自分の予想（省略可）' : 'My prediction (optional)'}
          <textarea
            rows={2}
            disabled={busy}
            value={guess}
            autoComplete="off"
            onChange={(e) => {
              edited()
              predict(e.target.value)
            }}
          />
        </label>
        <button
          className="btn"
          type="button"
          disabled={busy}
          onClick={() =>
            run({
              name: ja ? '自分の場面' : 'My case',
              setup,
              wanted: guess.trim() ? guess : '',
              own: true,
            })
          }
        >
          {ja ? 'この入力で試す' : 'Try this input'}
        </button>
      </div>
    </details>
  )
}
