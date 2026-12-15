import { Check, Printer, ArrowDownUp } from 'lucide-react'
import { useState } from 'react'

import { Link } from '../components/Link'
import { limits } from '../notebook/model'
import { useNotebook } from '../notebook/session'
import { readStamp, stampHint, stampLine } from '../notebook/stamp'
import { notebookPath } from '../notebook/starters'
import { Code, Finish, Hint, remember, Results, type Task } from './Bench'
import { printSlip, type PrintOrder } from './demos'

type Slip = { readonly order: PrintOrder; readonly word: string }

export function Stamp(task: Task) {
  const { locale } = task
  const ja = locale === 'ja'
  const initial = ja ? '準備中' : 'Cooking'
  const example = ja ? 'できた' : 'Ready'
  const [word, setWord] = useState(example)
  const [line, setLine] = useState<string>()
  const [order, setOrder] = useState<PrintOrder>('print-first')
  const [runs, setRuns] = useState<readonly Slip[]>([])
  const [compared, setCompared] = useState(false)
  const [error, setError] = useState('')
  const project = useNotebook()
  const source = line ?? stampLine(word.trim())
  const parsed = readStamp(source)
  const first = order === 'print-first'
  const print = ja ? '紙に写す' : 'Print the label'
  const write = ja ? '印を書き替える' : 'Change the label'
  const complete =
    compared &&
    parsed.ok &&
    parsed.value !== example &&
    !first &&
    runs[0]?.word === parsed.value &&
    runs[0].order === order
  const rows = runs.map((r) => {
    const { paper, trace } = printSlip(r.order, initial, r.word)
    return {
      trial:
        (r.order === 'print-first' ? print + ' → ' + write : write + ' → ' + print) +
        ' · ' +
        r.word,
      wanted: r.word,
      actual: paper,
      match: paper === r.word,
      detail: (
        <ol className="st-trace">
          {trace.map(({ step, stamp, paper: copy }) => (
            <li key={step}>
              {step === 'print' ? print : write}
              <span>
                {ja ? '印' : 'Label'} <b>{stamp}</b> · {ja ? '紙' : 'Paper'} <b>{copy || '―'}</b>
              </span>
            </li>
          ))}
        </ol>
      ),
    }
  })
  const [last] = runs
  const changed = last && (!parsed.ok || last.order !== order || last.word !== parsed.value)
  function run() {
    if (!parsed.ok) {
      setError(
        line === undefined
          ? ja
            ? `印の言葉は1〜${limits.stamp}文字で書こう。`
            : `Use 1–${limits.stamp} characters for the label.`
          : stampHint(parsed.error, locale),
      )
      return
    }
    if (parsed.value === initial) {
      setError(
        ja
          ? '「準備中」と違う言葉を入れると、変わったところが分かります。'
          : 'Pick a word other than “Cooking” so you can see the change.',
      )
      return
    }
    setError('')
    if (!first) setCompared(true)
    setRuns(
      remember(
        runs,
        { order, word: parsed.value },
        (a, b) => a.order === b.order && a.word === b.word,
      ).slice(0, 6),
    )
  }
  return (
    <>
      <section className="st-board">
        {last ? (
          <div className="st-counter">
            <strong>
              {ja ? '最初の印' : 'Starting label'}
              <b>{initial}</b>
            </strong>
            <Printer aria-hidden="true" />
            <strong>
              {ja ? '前に出た紙' : 'Last print'}
              <b>{rows[0]?.actual ?? '―'}</b>
            </strong>
          </div>
        ) : (
          <p className="st-caption">
            {ja ? '印は「準備中」。この順で動かすと？' : 'Start with “Cooking”. What prints?'}
          </p>
        )}
        {compared && (
          <>
            <label className="st-field">
              {line === undefined
                ? ja
                  ? '新しい印の言葉'
                  : 'New label'
                : ja
                  ? '印を変える1行'
                  : 'The line that changes the label'}
              <input
                type="text"
                value={line ?? word}
                autoComplete="off"
                spellCheck={false}
                maxLength={line === undefined ? 48 : 180}
                onChange={(e) => {
                  setError('')
                  if (line === undefined) setWord(e.target.value)
                  else setLine(e.target.value)
                }}
              />
            </label>
            <div className="st-row">
              {line === undefined && (
                <button
                  type="button"
                  className="nb-plain"
                  onClick={() => {
                    setWord(ja ? 'お渡しOK' : 'Pick up')
                    setError('')
                  }}
                >
                  {ja ? '「お渡しOK」にする' : 'Use “Pick up”'}
                </button>
              )}
              <button
                type="button"
                className="nb-plain"
                onClick={() => {
                  setError('')
                  if (line === undefined) setLine(source)
                  else {
                    if (parsed.ok) setWord(parsed.value)
                    setLine(undefined)
                  }
                }}
              >
                {line === undefined
                  ? ja
                    ? '1行を自分で書く'
                    : 'Edit the whole line'
                  : ja
                    ? '言葉だけに戻す'
                    : 'Words only'}
              </button>
            </div>
          </>
        )}
        <ol className="st-program">
          {(first ? ['print', 'write'] : ['write', 'print']).map((action) => (
            <li key={action}>
              <b>{action === 'print' ? print : write}</b>
              <code>{action === 'print' ? 'console.log(stamp)' : source}</code>
            </li>
          ))}
        </ol>
        <div className="st-row">
          {last && (
            <button
              type="button"
              className="btn"
              onClick={() => setOrder(first ? 'write-first' : 'print-first')}
            >
              <ArrowDownUp size={18} aria-hidden="true" />
              {ja ? '順番を入れ替える' : 'Swap the steps'}
            </button>
          )}
          <button type="button" className="btn primary" onClick={run}>
            {ja ? '印刷してみる' : 'Print a slip'}
          </button>
        </div>
        {error && (
          <p className="st-error" role="alert">
            {error}
          </p>
        )}
        {last && (
          <p className="st-caption">
            {ja ? '押すたびに「準備中」から始めます。' : 'Each run starts at “Cooking”.'}
          </p>
        )}
      </section>
      <Results locale={locale} rows={rows}>
        {!complete &&
          (changed
            ? ja
              ? '変えた後の紙はどうなる？ もう一度、印刷しよう。'
              : 'What will this version print? Print again.'
            : !compared || first
              ? ja
                ? '古い印が写ったね。「順番を入れ替える」を押して、もう一度印刷しよう。'
                : 'It copied the old label. Swap the steps and print again.'
              : ja
                ? '今度は自分の言葉か「お渡しOK」で、もう一度印刷しよう。'
                : 'Now print “Pick up” or a different label of your own.')}
      </Results>
      {complete && (
        <Finish {...task}>
          {project.current && parsed.ok && (
            <div className="st-row">
              {project.current.book.stamp === parsed.value ? (
                <span>
                  <Check size={16} aria-hidden="true" />
                  {ja ? 'メモも同じ印です' : 'Your list uses this label too'}
                </span>
              ) : (
                <button
                  className="btn nb-mint"
                  type="button"
                  onClick={() => {
                    if (project.current)
                      project.apply(project.current, { type: 'stamp', stamp: parsed.value })
                  }}
                >
                  {ja
                    ? `自分のメモの印を「${parsed.value}」に変える`
                    : `Use “${parsed.value}” on my list`}
                </button>
              )}
              <Link href={notebookPath(locale)} className="text-link">
                {ja ? 'メモを開いて保存' : 'Open my list to save'}
              </Link>
            </div>
          )}
        </Finish>
      )}
      <Hint locale={locale}>
        {ja
          ? '上の行から順に動きます。紙に写す行を指で隠してみよう。そこまでに印は変わったかな？'
          : 'Steps run from the top. Cover the print line. Did the label change before you got there?'}
      </Hint>
      <Code
        locale={locale}
        notes={
          ja
            ? 'stamp は言葉を覚える場所。これを変数と呼びます。console.log はその瞬間の中身を表示します。ここでは紙に写す役です。'
            : 'The variable stamp holds a label. Here console.log acts like a printer, showing the current value.'
        }
      >
        {[
          `let stamp = ${JSON.stringify(initial)}`,
          ...(first ? ['console.log(stamp)', source] : [source, 'console.log(stamp)']),
        ].join('\n')}
      </Code>
    </>
  )
}
