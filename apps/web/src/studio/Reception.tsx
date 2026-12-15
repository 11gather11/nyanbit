import { useState } from 'react'

import { Code, Finish, Hint, Options, remember, Results, type Task } from './Bench'
import { readField, type ReadWith } from './demos'
import { Manual } from './Manual'

type Ticket = {
  readonly method: ReadWith
  readonly clicked: readonly string[]
  readonly wanted: readonly string[]
  readonly values: readonly string[]
  readonly raw: string
}
const same = (a: Ticket, b: Ticket) =>
  a.method === b.method && a.clicked.join() === b.clicked.join()
type Priority = 'first' | 'ask' | 'last'

export function Reception(task: Task) {
  const { locale } = task
  const ja = locale === 'ja'
  const days = ja ? ['土', '日'] : ['Sat', 'Sun']
  const [clicked, setClicked] = useState<readonly string[]>([])
  const [runs, setRuns] = useState<readonly Ticket[]>([])
  const [method, setMethod] = useState<ReadWith>('get')
  const [priority, choose] = useState<Priority>()
  const [manual, opened] = useState(false)
  const [first, setFirst] = useState<{ readonly trial: Ticket; readonly helped: boolean }>()
  const display = (value: readonly string[]) =>
    value.join(ja ? '・' : ' + ') || (ja ? '未定' : 'Undecided')
  function receive(form: HTMLFormElement) {
    const result = readField(new FormData(form), method, 'day')
    const values = (Array.isArray(result) ? result : result === null ? [] : [result]).map(String)
    const trial = {
      method,
      clicked,
      wanted: days.filter((day) => clicked.includes(day)),
      values,
      raw: JSON.stringify(result),
    }
    setRuns(remember(runs, trial, same))
    setFirst(first ?? { trial, helped: manual })
  }
  const rows = runs.map((r) => ({
    trial: `${r.method} · ${r.clicked.join(' → ') || (ja ? '選択なし' : 'No checks')}`,
    actual: display(r.values),
    wanted: display(r.wanted),
    match: r.values.join() === r.wanted.join(),
    detail: (
      <p className="st-caption">
        {ja ? '道具から返ったもの' : 'Raw result'} <code>{r.raw}</code>
      </p>
    ),
  }))
  const found = runs.some((r, i) => r.method === 'get' && !rows[i]?.match)
  const checked = (count: number, firstDay?: string) =>
    runs.some(
      (r, i) =>
        r.method === 'getAll' &&
        rows[i]?.match &&
        r.wanted.length === count &&
        (!firstDay || r.clicked[0] === firstDay),
    )
  const both = days.every((day) => checked(2, day))
  const verified = found && checked(0) && checked(1) && both
  const next = !found
    ? ja
      ? '「get」が見落とす用紙を作ろう。一つに印をつけたときと、二つのときは？'
      : 'Try to make get miss something. What changes with a second check?'
    : !checked(2)
      ? ja
        ? '今の読み方で両方届いた？ 説明書のもう一つの読み方で同じ用紙を試そう。'
        : 'Did both days arrive? Try the other method on the same form.'
      : !checked(1)
        ? ja
          ? '前に動いた場面も大切。新しい読み方で、どちらか一つのときも試そう。'
          : 'Keep the new method. Does one check still work?'
        : !checked(0)
          ? ja
            ? '予定がまだ決まらない人は？ 新しい読み方で、印なしでも確かめよう。'
            : 'What if the visitor doesn’t know yet? Try no checks with the new method.'
          : !both
            ? ja
              ? `「印を外す」を押して、今度は${checked(2, days[0]) ? '日 → 土' : '土 → 日'}の順で両方に印をつけよう。`
              : `Clear the form. Now tick both days in this order: ${checked(2, days[0]) ? 'Sun → Sat' : 'Sat → Sun'}.`
            : undefined
  return (
    <>
      <section className="st-board">
        <p>
          {ja
            ? '何を選んで試す？ まず自分で用紙を作ってみよう。'
            : 'Which case will you try? Start by filling out a form.'}
        </p>
        <form
          className="st-stack"
          onSubmit={(e) => {
            e.preventDefault()
            receive(e.currentTarget)
          }}
        >
          <fieldset className="st-paper">
            <legend>{ja ? 'お祭りに行ける日' : 'Days I can come'}</legend>
            <div className="st-row">
              {days.map((day) => (
                <label key={day} className="st-tick">
                  <input
                    type="checkbox"
                    name="day"
                    value={day}
                    checked={clicked.includes(day)}
                    onChange={(e) =>
                      setClicked(
                        e.target.checked ? [...clicked, day] : clicked.filter((d) => d !== day),
                      )
                    }
                  />
                  {day}
                </label>
              ))}
              <button type="button" className="nb-plain" onClick={() => setClicked([])}>
                {ja ? '印を外す' : 'Clear the form'}
              </button>
            </div>
            <p className="st-caption">
              {ja ? '印をつけた順' : 'Order checked'}　{clicked.join(' → ') || '―'}
            </p>
          </fieldset>
          {first && (
            <Options
              legend={ja ? '用紙の読み方' : 'How to read the form'}
              values={[
                ['get', <code>get</code>],
                ['getAll', <code>getAll</code>],
              ]}
              selected={method}
              onSelect={setMethod}
            />
          )}
          <button type="submit" className="btn primary">
            {ja ? '用紙を読み取る' : 'Read the form'}
          </button>
          <p className="st-caption">
            {ja ? 'この画面で試します。送信はしません。' : 'This is a local test. Nothing is sent.'}
          </p>
        </form>
      </section>
      <Results locale={locale} rows={rows}>
        {next}
      </Results>
      <Manual locale={locale} onRead={() => opened(true)} topics={['get', 'getAll']}>
        <p>
          {ja
            ? 'FormData は用紙から作る記録。同じ名前の欄が二つあっても、印をつけた分は、用紙に並んだ順に入ります。'
            : 'FormData collects the checked fields in form order. Several entries can share a name.'}
        </p>
        <p>
          <code>get("day")</code>{' '}
          {ja
            ? 'は day の最初の一つ。なければ null。'
            : 'reads the first day, or null if there isn’t one.'}
        </p>
        <p>
          <code>getAll("day")</code>{' '}
          {ja
            ? 'は day を全部、一覧で返します。何もなければ空の一覧 []。'
            : 'reads all day entries as a list. With no entries it returns [].'}
        </p>
      </Manual>
      {first && (
        <Code
          locale={locale}
          notes={
            ja
              ? 'form は上の用紙。どちらの欄にも day という名前をつけています。印をつけた順は、別に記録しています。'
              : 'form is the form above. Both checkboxes are named day. We track the clicks separately.'
          }
        >{`const data = new FormData(form)\nconst days = data.${method}("day")\nconsole.log(days)`}</Code>
      )}
      {verified && method === 'getAll' && (
        <section className="st-board">
          <h2>{ja ? '新しいお願い' : 'One more request'}</h2>
          <p>
            {ja
              ? '最初に押した日を第一希望にしたい。受け取れるのは getAll の結果だけ。どうする？'
              : 'Make the first click the top choice. You only receive the getAll result. What can you do?'}
          </p>
          <div className="st-boxes">
            {days.map((day) => {
              const r = runs.find(
                (t) => t.method === 'getAll' && t.clicked.length === 2 && t.clicked[0] === day,
              )
              return (
                r && (
                  <div key={day}>
                    <b>{r.clicked.join(' → ')}</b>
                    <p>
                      <code>{r.raw}</code>
                    </p>
                  </div>
                )
              )
            })}
          </div>
          <Options
            legend={ja ? '第一希望の決め方' : 'How to identify a first choice'}
            values={[
              ['first', ja ? '一覧の先頭を使う' : 'Use the first entry'],
              ['last', ja ? '一覧の最後を使う' : 'Use the last entry'],
              [
                'ask',
                ja
                  ? 'この記録だけでは分からない。別の欄で聞く'
                  : 'The list can’t tell us. Ask separately',
              ],
            ]}
            selected={priority}
            onSelect={choose}
          />
          {priority && priority !== 'ask' && (
            <p role="status" className="st-next">
              {ja
                ? '押した順は逆なのに、返ってきた二つの一覧は同じだね。'
                : 'Opposite clicks gave the very same list. How could we tell them apart?'}
            </p>
          )}
        </section>
      )}
      {verified && method !== 'getAll' && (
        <p className="st-next">
          {ja
            ? '両方の日を読めた方法に戻して、次の相談を聞こう。'
            : 'Return to the method that read both days for the next request.'}
        </p>
      )}
      {verified && priority === 'ask' && method === 'getAll' && first && (
        <Finish {...task}>
          <p>
            {ja
              ? `最初に試した用紙は「${display(first.trial.clicked)}」。${first.helped ? '説明書を開いてから' : '説明書を開く前に'}試しました。`
              : `Your first form was “${display(first.trial.clicked)}”. You tried it ${first.helped ? 'after opening' : 'before opening'} the manual.`}
          </p>
          <p>
            {ja
              ? '第一希望は別の欄で聞こう。次はあなたが受付を作る番です。'
              : 'Ask for a top choice separately. Now it’s your turn to build a form.'}
          </p>
        </Finish>
      )}
      <Hint locale={locale}>
        {ja
          ? '日だけ、両方、印なしを試そう。両方のときは、土から押した記録と日から押した記録を比べよう。'
          : 'Try Sunday alone, both days and neither. For both, compare starting on Saturday with starting on Sunday.'}
      </Hint>
    </>
  )
}
