import { Eye, Save as Disk } from 'lucide-react'
import { useState } from 'react'

import { change, parseNotebook, serializeNotebook, type Notebook } from '../notebook/model'
import { starters } from '../notebook/starters'
import { Code, Finish, Hint, Options, Results, type Task, type Result } from './Bench'

type Marks = 'bottle' | 'towel' | 'pair' | 'empty'
function marks({ items }: Notebook): Marks {
  const [bottle, towel] = items
  return bottle?.marked ? (towel?.marked ? 'pair' : 'bottle') : towel?.marked ? 'towel' : 'empty'
}

export function Save(task: Task) {
  const { locale } = task
  const ja = locale === 'ja'
  const clean = starters[locale].bag
  const [now, setNow] = useState(clean)
  const [saved, setSaved] = useState(serializeNotebook(clean))
  const [show, setShow] = useState(false)
  const [prediction, predict] = useState<Marks>()
  const [runs, setRuns] = useState<readonly Result[]>([])
  const [done, setDone] = useState(false)
  const [note, setNote] = useState('')
  const names = {
    empty: ja ? '印なし' : 'Neither',
    bottle: ja ? 'すいとうだけ' : 'Bottle only',
    towel: ja ? 'タオルだけ' : 'Towel only',
    pair: ja ? '両方' : 'Both',
  }
  const stored = parseNotebook(saved) ?? clean
  function reopen() {
    if (!prediction) return
    const changeTowel = marks(now) === 'pair'
    const right = marks(stored) === 'bottle'
    const predicted = marks(stored) === prediction
    setDone(changeTowel && right && predicted)
    setRuns([
      {
        trial: ja
          ? `閉じる前は${names[marks(now)]}。予想は${names[prediction]}`
          : `Before closing · ${names[marks(now)]} / Prediction · ${names[prediction]}`,
        actual: names[marks(stored)],
        wanted: names.bottle,
        match: right,
        detail: (
          <p>
            {predicted
              ? ja
                ? '予想と同じ。'
                : 'Matched your prediction.'
              : ja
                ? '予想とちがった。'
                : 'Different from your prediction.'}{' '}
            {!right
              ? ja
                ? 'すいとうだけに印をつけたところで保存してみよう。'
                : 'Save a copy with just the bottle checked.'
              : !changeTowel
                ? ja
                  ? '次は両方に印をつけて、保存せずに開き直そう。'
                  : 'Now check both, then reopen without saving.'
                : !predicted
                  ? ja
                    ? '開き直したときの印は、上の「保存した写し」と同じだよ。両方に印をつけてもう一回。'
                    : 'Reopening brings back the saved copy. Try again with both checked.'
                  : ja
                    ? 'タオルの印だけが戻ったね。'
                    : 'Only the towel check was undone.'}
          </p>
        ),
      },
      ...runs.slice(0, 3),
    ])
    setNow(stored)
    setShow(true)
    setNote('')
    predict(undefined)
  }
  return (
    <>
      <section className="st-board">
        <p className="st-caption">
          {ja
            ? '練習用のメモです。自分のメモは変わりません。'
            : 'A practice list. Your own list stays untouched.'}
        </p>
        <div className="st-boxes">
          <div>
            <h2>{ja ? 'いまのメモ' : 'On screen'}</h2>
            {now.items.map((item) => (
              <label className="st-tick" key={item.id}>
                <input
                  type="checkbox"
                  checked={item.marked}
                  onChange={() => {
                    setDone(false)
                    setNow(change(now, { type: 'toggle', id: item.id }))
                    setNote('')
                    predict(undefined)
                  }}
                />
                {item.name}
              </label>
            ))}
          </div>
          <div>
            <h2>{ja ? '保存した写し' : 'Saved copy'}</h2>
            {show ? <p>{names[marks(stored)]}</p> : <p aria-hidden="true">？</p>}
            <button className="nb-plain" type="button" onClick={() => setShow(!show)}>
              <Eye size={17} aria-hidden="true" />
              {show ? (ja ? '隠す' : 'Hide') : ja ? 'のぞく' : 'Peek'}
            </button>
          </div>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setDone(false)
            setSaved(serializeNotebook(now))
            predict(undefined)
            setShow(false)
            setNote(
              ja
                ? `保存したよ（${names[marks(now)]}）。今のメモを変えてみよう。`
                : `Saved (${names[marks(now)]}). Try changing the list on screen.`,
            )
          }}
        >
          <Disk size={18} aria-hidden="true" />
          {ja ? 'いまのメモを保存' : 'Save this copy'}
        </button>
        {note && <p role="status">{note}</p>}
        <Options
          legend={ja ? '開き直すと残る印は？' : 'Which checks will come back?'}
          selected={prediction}
          onSelect={predict}
          values={[
            ['empty', names.empty],
            ['bottle', names.bottle],
            ['towel', names.towel],
            ['pair', names.pair],
          ]}
        />
        <button type="button" className="btn primary" disabled={!prediction} onClick={reopen}>
          {ja ? '保存せずに閉じて開き直す' : 'Reopen without saving'}
        </button>
      </section>
      <Results locale={locale} rows={runs} />
      {done && <Finish {...task} />}
      <Hint locale={locale}>
        {ja
          ? 'すいとうに印 → 保存 → タオルにも印。今と保存した写しを見比べて、残る印を予想しよう。'
          : 'Check the bottle, save, then check the towel too. Compare the screen and saved copy before you predict.'}
      </Hint>
      <Code
        locale={locale}
        notes={
          ja
            ? '保存するときは印の一覧を文字に写します。開き直すときはその文字から一覧を作ります。ここでは練習画面の中にだけ写しを置きます。'
            : 'Saving here makes a text copy. Reopening rebuilds a list from that text. The practice copy only lives on this screen.'
        }
      >{`let marks = [true, false]\nconst saved = JSON.stringify(marks)\nmarks[1] = true\nmarks = JSON.parse(saved)\nconsole.log(marks)`}</Code>
    </>
  )
}
