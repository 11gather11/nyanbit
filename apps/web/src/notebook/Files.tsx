import { Download, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { OpenLocalFile } from '../components/OpenLocalFile'
import type { Locale } from '../lesson/types'
import { downloadHtml } from '../lib/portable'
import type { Notebook } from './model'
import { listHtml, readListFile } from './portable'
import { useNotebook } from './session'

export function Files({
  locale,
  expanded,
  open,
  deleted,
}: {
  readonly locale: Locale
  readonly expanded: boolean
  readonly open: (next: Notebook) => void
  readonly deleted: () => void
}) {
  const { current, hasCopy, store } = useNotebook()
  const ja = locale === 'ja'
  const [error, setError] = useState('')

  function download(list: Notebook) {
    setError('')
    try {
      downloadHtml(listHtml(list, locale), 'nyanbit-notebook.html')
    } catch {
      setError(
        ja
          ? 'ファイルを作れませんでした。この画面のメモは残っています。'
          : 'Could not make a file. Your list is still here.',
      )
    }
  }

  function erase() {
    if (
      !confirm(
        ja
          ? 'このブラウザのメモと、編集中の内容を消しますか？　元には戻せません。'
          : 'Delete this browser’s checklist and any unsaved changes? This cannot be undone.',
      )
    )
      return
    const result = store(null)
    if (result === 'stored') deleted()
    else
      setError(
        ja
          ? 'メモが変わったか、ブラウザにより削除できませんでした。'
          : 'The list changed or the browser blocked deletion.',
      )
  }

  return (
    <details className="nb-files" open={expanded || undefined}>
      <summary>{ja ? 'ファイルに保存・読み込み・削除' : 'Files and local data'}</summary>
      <p>
        {ja
          ? '項目と印をすべて含むHTMLファイルです。オフラインで使えます。編集はここから開き直してください。'
          : 'The HTML file includes all items and checks. Use it offline or reopen it here to edit.'}
      </p>
      <div className="nb-row">
        {current && (
          <button type="button" className="nb-plain" onClick={() => download(current.book)}>
            <Download size={18} aria-hidden="true" />
            {ja ? 'ファイルに保存' : 'Save to file'}
          </button>
        )}
        <OpenLocalFile
          label={ja ? 'メモのファイル' : 'List file'}
          button={ja ? 'ファイルを開く' : 'Open a file'}
          className="nb-plain"
          parse={readListFile}
          open={open}
          error={(failed) =>
            setError(
              !failed
                ? ''
                : ja
                  ? 'メモを読み取れませんでした。Nyanbitで保存したメモのファイルを選んでください。'
                  : 'Could not read a checklist. Choose a list file saved by Nyanbit.',
            )
          }
        />
        {hasCopy && (
          <button type="button" className="nb-plain nb-danger" onClick={erase}>
            <Trash2 size={16} aria-hidden="true" />
            {ja ? 'ブラウザのメモを削除' : 'Delete local copy'}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="nb-error">
          {error}
        </p>
      )}
    </details>
  )
}
