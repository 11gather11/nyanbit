import {
  ChevronRight,
  Copy,
  Download,
  FileText,
  FolderClosed,
  FolderOpen,
  Undo2,
} from 'lucide-react'
import { useState } from 'react'

import written from '../../../../docs/curriculum/part-1/見本/持ち物.txt?raw'
import { Hint, Next, Notice } from '../Frame'

export const original = written.trim().split(/\r?\n/)

export function KitLink({
  onDownload,
  primary = false,
}: {
  onDownload?: () => void
  primary?: boolean
}) {
  return (
    <a
      className={primary ? 'primary' : 'secondary'}
      href="/part-1.zip"
      download="Nyanbit-第1部.zip"
      onClick={onDownload}
    >
      <Download aria-hidden size={20} />
      練習用のファイルを受け取る
    </a>
  )
}

export function FilePath({ place, file }: { place: string; file?: string }) {
  return (
    <div className="file-path">
      <FolderOpen aria-hidden size={20} />
      {place}
      {file && (
        <>
          <ChevronRight aria-hidden size={16} />
          {file}.txt
        </>
      )}
    </div>
  )
}

export function CopyPractice({ done }: { done: () => void }) {
  const [folder, open] = useState('第1部')
  const [selected, select] = useState(false)
  const [copied, copy] = useState(false)
  const [pasted, paste] = useState(false)
  const [tip, say] = useState('')
  function enter(next: string) {
    open(next)
    select(false)
    say('')
  }
  const isRoot = folder === '第1部'
  const isSource = folder === '見本'
  const steps = () => {
    if (isRoot)
      return !copied ? '「見本」のフォルダを開きましょう。' : '次は「練習」のフォルダを開きます。'
    if (isSource)
      return copied
        ? 'コピーしても、ここは同じ見た目です。上の「第1部に戻る」を押しましょう。'
        : selected
          ? '「コピー」を押します。'
          : '「持ち物.txt」を1回押して、選びます。'
    if (!copied) return 'ここには「相談」だけ。第1部に戻り、「見本」を開いてみましょう。'
    return pasted
      ? '「練習」にも「持ち物」ができました。'
      : '「貼り付け」で「持ち物」のコピーを置きます。'
  }
  return (
    <>
      <div className="sheet-title">
        <h2>フォルダを開く</h2>
        <span className="slip">画面で練習</span>
      </div>
      <p role="status">{steps()}</p>
      <div className="directory">
        <div className="dir-top">
          <FilePath place={folder} />
          {!isRoot && (
            <button className="text-btn" onClick={() => enter('第1部')}>
              第1部に戻る
            </button>
          )}
        </div>
        {isRoot ? (
          ['見本', '練習'].map((name) => (
            <button key={name} onClick={() => enter(name)}>
              <FolderClosed aria-hidden />
              {name}
              <ChevronRight aria-hidden />
            </button>
          ))
        ) : (
          <>
            {!isSource && (
              <button
                onClick={() =>
                  say('「相談」は第3章で使うファイルです。今は「持ち物」をコピーします。')
                }
              >
                <FileText aria-hidden />
                相談.txt
              </button>
            )}
            {(isSource || pasted) && (
              <button
                aria-pressed={selected}
                onClick={() => {
                  select(true)
                  say('')
                }}
              >
                <FileText aria-hidden />
                持ち物.txt
              </button>
            )}
          </>
        )}
      </div>
      {tip && <Notice>{tip}</Notice>}
      {isSource && selected && !copied && (
        <button className="primary" onClick={() => copy(true)}>
          <Copy aria-hidden size={18} />
          コピー
        </button>
      )}
      {!isRoot &&
        !isSource &&
        copied &&
        (!pasted ? (
          <button
            className="primary"
            onClick={() => {
              paste(true)
              say('')
            }}
          >
            貼り付け
          </button>
        ) : (
          <Next onClick={done}>コピーを開く</Next>
        ))}
      <small>「.txt」は文字のファイルの目印です。この末尾の部分を拡張子と呼びます。</small>
    </>
  )
}

type EditState = 'place' | 'kana' | 'convert' | 'fix' | 'undo' | 'save'
const prompt: Record<EditState, string> = {
  place: '「傘」の左に文字を足します。書き足したい行を押してください。',
  kana: '細い線のところに文字が入ります。「あおい」を入力します。',
  convert: 'ひらがなが入りました。変換を押して漢字にしましょう。',
  fix: '選んだ漢字を確定しましょう。',
  undo: '一度「青い」を取り消してみましょう。',
  save: '上から、鍵・財布・青い傘ですね。保存して閉じましょう。',
}
export function TypePractice({ done }: { done: (text: string) => void }) {
  const [stage, go] = useState<EditState>('place')
  const [again, undo] = useState(false)
  const [tip, say] = useState('')
  function pick(line: string) {
    if (line === '傘') {
      say('')
      go('kana')
    } else {
      say('ここは「' + line + '」の行です。色を書き足したいのはどの行ですか？')
    }
  }
  const value = stage === 'convert' ? 'あおい' : stage === 'kana' ? '' : '青い'
  return (
    <>
      <div className="sheet-title">
        <h2>コピーに書き足す</h2>
        <span className="slip">画面で練習</span>
      </div>
      <p role="status">
        {again && stage === 'kana'
          ? '「傘」に戻りました。もう一度、青い傘にしてください。'
          : prompt[stage]}
      </p>
      <div className="directory">
        <FilePath place="練習" file="持ち物" />
        {stage === 'place' ? (
          original.map((line) => (
            <button key={line} onClick={() => pick(line)}>
              {line}
            </button>
          ))
        ) : (
          <div className="file-text">
            {original.map((line) => (
              <div key={line}>
                {line === '傘' && (
                  <>
                    <span className={stage === 'convert' || stage === 'fix' ? 'converting' : ''}>
                      {value}
                    </span>
                    <span className="cursor" aria-hidden />
                  </>
                )}
                {line}
              </div>
            ))}
          </div>
        )}
      </div>
      {tip && <Notice>{tip}</Notice>}
      {stage === 'kana' && (
        <button className="primary" onClick={() => go('convert')}>
          あおい
        </button>
      )}
      {stage === 'convert' && (
        <button className="primary" onClick={() => go('fix')}>
          変換　スペースキー
        </button>
      )}
      {stage === 'fix' && (
        <button className="primary" onClick={() => go(again ? 'save' : 'undo')}>
          確定　Enter
        </button>
      )}
      {stage === 'undo' && (
        <button
          className="secondary"
          onClick={() => {
            go('kana')
            undo(true)
          }}
        >
          <Undo2 aria-hidden size={18} />
          直前の入力を取り消す
        </button>
      )}
      {stage === 'save' && <Next onClick={() => done(value + '傘')}>保存して閉じる</Next>}
      <Hint title="PCで入力するなら">
        「傘」の左に細い線を置いて、日本語入力で a o i
        と打ちます。かな入力なら「あ」「お」「い」です。すでに「青い」と出ていれば、変換は飛ばして確定できます。
      </Hint>
    </>
  )
}

export function OpenBoth({ copy, done }: { copy: readonly string[]; done: () => void }) {
  const [folder, open] = useState<'見本' | '練習'>()
  const [seen, read] = useState<string[]>([])
  function close() {
    if (folder && !seen.includes(folder)) read([...seen, folder])
    open(undefined)
  }
  return (
    <>
      <div className="sheet-title">
        <h2>もう一度開く</h2>
        <span className="slip">画面で練習</span>
      </div>
      {folder ? (
        <>
          <div className="directory">
            <FilePath place={folder} file="持ち物" />
            <div className="file-text">{(folder === '見本' ? original : copy).join('\n')}</div>
          </div>
          <button className="secondary" onClick={close}>
            ファイルを閉じる
          </button>
        </>
      ) : (
        <>
          <p>二つのファイルを、順に開いて閉じます。最後の行を覚えておきましょう。</p>
          {(['見本', '練習'] as const).map((place) => (
            <button className="secondary paired" key={place} onClick={() => open(place)}>
              <FilePath place={place} file="持ち物" />
              <b>{seen.includes(place) ? '確認済み' : '開く'}</b>
            </button>
          ))}
          {seen.length === 2 && <Next onClick={done}>違いを答える</Next>}
        </>
      )}
    </>
  )
}
