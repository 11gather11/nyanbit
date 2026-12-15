import { Croissant } from 'lucide-react'
import { useState } from 'react'

import { Code, Finish, Hint, Options, remember, type Task } from './Bench'
import { search, type SearchIn } from './demos'
import { Manual } from './Manual'

export function Search(task: Task) {
  const { locale } = task
  const ja = locale === 'ja'
  const product = ja ? '食パン' : 'bread roll'
  const part = ja ? 'パン' : 'roll'
  const other = ja ? 'ジャム' : 'jam'
  const [query, setQuery] = useState(product)
  const [history, setHistory] = useState<readonly string[]>([])
  const [catalog, setCatalog] = useState<SearchIn>()
  const [coupon, setCoupon] = useState<SearchIn>()
  const [checking, check] = useState(false)
  const [last] = history
  const word = query.trim()
  const display = (v: boolean) => (v ? (ja ? 'あった' : 'Found') : ja ? 'なかった' : 'No match')
  const values = [
    ['list', ja ? '一覧' : 'List'],
    ['text', ja ? '品名' : 'Text'],
  ] as const
  const differing = history.find((q) => search('text', product, q) !== search('list', product, q))
  const matches = history.includes(product)
  const absent = history.some((q) => !search('text', product, q))
  const enough = differing !== undefined && matches && absent
  const correct = checking && enough && catalog === 'text' && coupon === 'list'
  const program = (q: string) =>
    `const product = ${JSON.stringify(product)}\nconst list = [product]\nconst word = ${JSON.stringify(q)}\nconsole.log(list.includes(word))\nconsole.log(product.includes(word))`
  return (
    <>
      <section className="st-board">
        <div className="st-product">
          <Croissant size={32} aria-hidden="true" />
          <strong>{product}</strong>
          <span>{ja ? '今日の品物はこの一つ' : 'Today’s only product'}</span>
        </div>
        <form
          className="st-stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (!word) return
            setHistory(remember(history, word, (a, b) => a === b).slice(0, 8))
            check(false)
          }}
        >
          <label className="st-field">
            {ja ? '探す言葉' : 'Search word'}
            <input
              autoComplete="off"
              type="text"
              value={query}
              maxLength={36}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="st-row">
            {[product, part, other].map((q) => (
              <button type="button" className="st-key" key={q} onClick={() => setQuery(q)}>
                {q}
              </button>
            ))}
          </div>
          <button className="btn primary" type="submit" disabled={!word}>
            {ja ? '二つの道具で探す' : 'Try both searches'}
          </button>
          {!word && (
            <p className="st-caption">
              {ja ? '探す言葉を一つ入れよう。' : 'Enter a word to search for.'}
            </p>
          )}
        </form>
        {last && (
          <>
            <div className="st-boxes" role="status">
              {values.map(([key, name]) => (
                <div key={key}>
                  <h2>{name}</h2>
                  <code>{JSON.stringify(key === 'list' ? [product] : product)}</code>
                  <p className="st-badge">{display(search(key, product, last))}</p>
                </div>
              ))}
            </div>
            <p className="st-caption">{ja ? `「${last}」で探した結果` : `Results for “${last}”`}</p>
            <Code
              locale={locale}
              notes={
                ja
                  ? '最初の表示は一覧、次は品名で探した結果。true なら「あった」です。'
                  : 'The list result comes first, then the text result. true means found.'
              }
            >
              {program(last)}
            </Code>
          </>
        )}
        <Manual locale={locale} topics={['Array.includes', 'String.includes']}>
          <p>
            <code>["cat"].includes("at")</code> → false
          </p>
          <p>
            {ja
              ? '角かっこ [ ] は一覧。「at」と同じ一件を探します。'
              : 'Brackets [ ] make a list. Is there an entry equal to “at”?'}
          </p>
          <p>
            <code>"cat".includes("at")</code> → true
          </p>
          <p>
            {ja
              ? 'こちらは一つの言葉の中を探します。英語の大文字と小文字も区別します。'
              : 'This searches inside one string. Uppercase and lowercase letters are different.'}
          </p>
        </Manual>
      </section>
      {last && (
        <section className="st-board">
          <table className="st-compare">
            <caption>{ja ? '同じ言葉で比べた記録' : 'What you searched for'}</caption>
            <thead>
              <tr>
                <th>{ja ? '言葉' : 'Word'}</th>
                <th>{ja ? '一覧' : 'List'}</th>
                <th>{ja ? '品名' : 'Text'}</th>
              </tr>
            </thead>
            <tbody>
              {history.map((q) => (
                <tr key={q}>
                  <th scope="row">{q}</th>
                  {values.map(([key]) => (
                    <td key={key}>{display(search(key, product, q))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {!enough && (
            <p role="status" className="st-next">
              {!differing
                ? ja
                  ? '結果が分かれる言葉を作れる？ 品名を少しだけ短くしてみよう。'
                  : 'Can you make the results differ? Shorten the product name.'
                : !matches
                  ? ja
                    ? '次は品名をそのまま探そう。'
                    : 'Now try the complete product name.'
                  : ja
                    ? '今度は、どこにもない言葉でも試そう。'
                    : 'Now try a word that isn’t there at all.'}
            </p>
          )}
          <Options
            legend={
              ja ? '一部分でも見つけたい。どちらの中を探す？' : 'Which search finds part of a name?'
            }
            selected={catalog}
            values={values}
            onSelect={(v) => {
              setCatalog(v)
              check(false)
            }}
          />
          <Options
            legend={
              ja
                ? 'クーポンは対象の品名とぴったり同じときだけ。どちらを使う？'
                : 'A coupon needs an exact product match. Which search fits?'
            }
            selected={coupon}
            values={values}
            onSelect={(v) => {
              setCoupon(v)
              check(false)
            }}
          />
          <button
            type="button"
            className="btn primary"
            disabled={!catalog || !coupon}
            onClick={() => check(true)}
          >
            {ja ? '使い分けを確かめる' : 'Check both choices'}
          </button>
          {checking && enough && !correct && (
            <p className="st-next" role="status">
              {ja
                ? `「${differing}」の行を見よう。検索では見つけたいけれど、クーポンの対象にはできないね。`
                : `Look at “${differing}”. We want the search to find it, but the coupon needs a complete match.`}
            </p>
          )}
        </section>
      )}
      {correct && <Finish {...task} />}
      <Hint locale={locale}>
        {ja
          ? '上の3つの言葉を一つずつ選んで、両方で探そう。結果が分かれた行に注目。'
          : 'Pick the three sample words one at a time. Look for the row where the tools disagree.'}
      </Hint>
    </>
  )
}
