import { Check, Bot } from 'lucide-react'
import { useState } from 'react'

import { Link } from '../components/Link'
import { label, limits } from '../notebook/model'
import { useNotebook } from '../notebook/session'
import { notebookPath } from '../notebook/starters'
import { Code, Finish, Hint, Options, type Task } from './Bench'
import { checklists, checkProposal, type Sample } from './demos'
import { Manual } from './Manual'

const samples = ['some', 'all', 'none', 'empty'] as const

type Decision = 'a' | 'b' | 'neither' | 'wait'

export function Ready(task: Task) {
  const { locale } = task
  const ja = locale === 'ja'
  const [tried, setTried] = useState<readonly Sample[]>([])
  const [choice, choose] = useState<Decision>()
  const [evidence, setEvidence] = useState<Sample>()
  const [decided, setDecided] = useState(false)
  const names = {
    some: ja ? '片方だけ' : 'One checked',
    all: ja ? '両方に印' : 'Both checked',
    none: ja ? '印はゼロ' : 'Neither checked',
    empty: ja ? '項目なし' : 'No items',
  }
  const output = (done: boolean) => (done ? (ja ? '完了' : 'Done') : ja ? '出さない' : 'No message')
  const [last] = tried
  const complete = tried.length === samples.length
  const proof =
    evidence !== undefined &&
    tried.includes(evidence) &&
    checkProposal('plain', evidence) !== checkProposal('guarded', evidence)
  const solved = complete && decided && choice === 'b' && proof
  const allCases = samples.map((id) => [id, names[id]] as const)
  const ask = ja ? '全部に印をつけると「完了」と出ます。' : 'Both checks gave me “Done”.'
  return (
    <>
      <section className="st-board">
        <p className="st-caption">
          <Bot size={17} aria-hidden="true" />{' '}
          {ja ? '練習用のAIです。通信はしません。' : 'Simulated AI. No messages are sent.'}
        </p>
        <div className="st-proposals">
          <p>
            <b>A</b> {ja ? '「まだ」がないなら完了。' : 'Done if nothing is left unchecked.'} {ask}
          </p>
          <p>
            <b>B</b>{' '}
            {ja
              ? '先にメモに項目があるかを見ます。そのあと、全部の印を調べます。'
              : 'First look for at least one item. Then check every mark.'}
          </p>
        </div>
        <p className="st-legend">
          {ja ? 'どのメモで両方の案を試す？' : 'Test both suggestions on a list'}
        </p>
        <div className="st-cases">
          {samples.map((id) => (
            <button
              type="button"
              key={id}
              className={tried.includes(id) ? 'checked' : ''}
              onClick={() => {
                setTried([id, ...tried.filter((old) => old !== id)])
                setDecided(false)
              }}
            >
              <span aria-hidden="true">
                {checklists[id].map((v) => (v ? '☑' : '☐')).join(' ') || '―'}
              </span>{' '}
              {names[id]}
              {tried.includes(id) && <span className="sr-only">{ja ? '確認済み' : 'Tested'}</span>}
            </button>
          ))}
        </div>
        <div role="status">
          {last && (
            <p className="st-caption">
              {names[last]} ·{' '}
              {checkProposal('plain', last) === checkProposal('guarded', last)
                ? ja
                  ? '二つは同じ結果。'
                  : 'Same result for both.'
                : ja
                  ? '二つの結果が分かれたよ。'
                  : 'Two different results.'}
            </p>
          )}
        </div>
        {tried.length > 0 && (
          <table className="st-compare">
            <caption>{ja ? '試した記録' : 'Test results'}</caption>
            <thead>
              <tr>
                <th>{ja ? '項目' : 'Case'}</th>
                <th>{ja ? '依頼' : 'Wanted'}</th>
                <th>A</th>
                <th>B</th>
              </tr>
            </thead>
            <tbody>
              {tried.map((id) => (
                <tr key={id}>
                  <th scope="row">{names[id]}</th>
                  <td>{output(id === 'all')}</td>
                  {(['plain', 'guarded'] as const).map((method) => {
                    const actual = checkProposal(method, id)
                    const wrong = actual !== (id === 'all')
                    return (
                      <td key={method} className={wrong ? 'st-miss' : ''}>
                        {output(actual)}
                        {wrong && <b>{ja ? 'ちがう' : 'Differs'}</b>}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Code
          locale={locale}
          notes={
            ja
              ? 'marks は印の一覧。true は印あり、false は印なし。AとBの結果を順に表示します。'
              : 'marks holds the checks. true is checked, false is unchecked. A prints first, then B.'
          }
        >{`const marks = ${JSON.stringify(checklists[last ?? 'all'])}\nconst a = marks.every(Boolean)\nconst b = marks.length > 0 && a\nconsole.log(a, b)`}</Code>
        <Manual locale={locale} topics={['every']}>
          <p>
            {ja
              ? 'every は条件を満たさない物が一つでもあると false で止まります。最後まで見つからなければ true。'
              : 'every stops at the first item that fails the check and returns false. If it finds no such item, it returns true.'}
          </p>
          <p>
            {ja
              ? '空の一覧には、失敗する物もありません。長さ（length）も見ると、項目があるかを区別できます。'
              : 'An empty list has no failing items. Its length tells you whether the list has any items.'}
          </p>
        </Manual>
      </section>
      <section className="st-board">
        <Options
          legend={ja ? 'この依頼で使う案は？' : 'What would you use for this request?'}
          selected={choice}
          onSelect={(v) => {
            choose(v)
            setDecided(false)
          }}
          values={[
            ['a', ja ? 'Aを使う' : 'Use A'],
            ['b', ja ? 'Bを使う' : 'Use B'],
            ['neither', ja ? '両方見送る' : 'Use neither'],
            ['wait', ja ? 'まだ決めない' : 'Keep testing'],
          ]}
        />
        {choice && choice !== 'wait' && (
          <Options
            legend={ja ? '違いが分かったメモは？' : 'Which list told the suggestions apart?'}
            values={allCases}
            selected={evidence}
            onSelect={(v) => {
              setEvidence(v)
              setDecided(false)
            }}
          />
        )}
        <button
          type="button"
          className="btn primary"
          disabled={!choice}
          onClick={() => setDecided(true)}
        >
          {ja ? '記録と照らし合わせる' : 'Compare with my results'}
        </button>
        {decided && !solved && (
          <p role="status" className="st-next">
            {!complete
              ? ja
                ? `まだ「${names[samples.find((id) => !tried.includes(id)) ?? 'empty']}」を試していないよ。両方の案を同じ条件で確かめよう。`
                : `Try “${names[samples.find((id) => !tried.includes(id)) ?? 'empty']}” with both suggestions too.`
              : choice === 'wait'
                ? ja
                  ? '保留にしても大丈夫。4行とも依頼と同じ案があるか見てみよう。'
                  : 'You can wait. Does either column match all four requests?'
                : !proof
                  ? ja
                    ? 'AとBで結果が分かれた行はどこ？'
                    : 'Find the row with different results for A and B.'
                  : choice === 'a'
                    ? ja
                      ? '「項目なし」の行で、Aは何を出したかな？'
                      : 'What did A show with no items?'
                    : ja
                      ? '4行とも依頼に合う案が一つあるよ。'
                      : 'One column matches the request in every row.'}
          </p>
        )}
      </section>
      {solved && (
        <Finish {...task}>
          <UseMessage {...task} />
        </Finish>
      )}
      <Hint locale={locale}>
        {ja
          ? '印がゼロの2項目と、項目そのものがゼロのメモを比べよう。'
          : 'Compare two unchecked items with no items at all.'}
      </Hint>
    </>
  )
}

function UseMessage({ locale }: Task) {
  const ja = locale === 'ja'
  const project = useNotebook()
  const [text, setText] = useState(
    project.current?.book.finish ?? (ja ? 'ぜんぶに印がついたよ！' : 'Everything checked!'),
  )
  const value = label(text, limits.finish)
  const current = project.current
  return (
    <div className="st-gift">
      {current && (
        <>
          <label className="st-field">
            {ja ? `「${current.book.title}」の完了の言葉` : `Message for “${current.book.title}”`}
            <input
              type="text"
              autoComplete="off"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={limits.finish * 2}
            />
          </label>
          {!value && (
            <p className="st-error">
              {ja ? `1〜${limits.finish}文字で書こう。` : `Use 1–${limits.finish} characters.`}
            </p>
          )}
          {value && current.book.finish === value ? (
            <p role="status">
              <Check size={17} aria-hidden="true" />
              {ja ? 'いまのメモに入っています。' : 'Your list uses this message.'}
            </p>
          ) : (
            <button
              type="button"
              className="btn nb-mint"
              disabled={!value}
              onClick={() => {
                if (value) project.apply(current, { type: 'finish', text: value })
              }}
            >
              {ja ? 'Bの案をメモで使う' : 'Apply B to my list'}
            </button>
          )}
        </>
      )}
      <Link className="nb-link" href={notebookPath(locale)}>
        {current
          ? ja
            ? 'メモを開いて保存'
            : 'Open my list to save'
          : ja
            ? '自分のメモを作る'
            : 'Make a checklist'}{' '}
        →
      </Link>
      <p className="st-caption">
        {ja
          ? '完了が表すのは、メモにつけた印です。かばんの中身までは分かりません。'
          : 'Done describes the marks. It cannot tell you what is in a real bag.'}
      </p>
    </div>
  )
}
