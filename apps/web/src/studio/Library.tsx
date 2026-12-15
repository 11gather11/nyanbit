import { ArrowLeftRight } from 'lucide-react'
import { useState } from 'react'

import { Code, Finish, Hint, Options, remember, Results, type Task } from './Bench'
import { lend, type MatchBy } from './demos'

const tests = { title: 'book.title === "Moon"', position: 'i === 1', id: 'book.id === 42' }

type Loan = { readonly by: MatchBy; readonly reverse: boolean }

export function Library(task: Task) {
  const { locale } = task
  const ja = locale === 'ja'
  const [by, setBy] = useState<MatchBy>('title')
  const [reverse, setReverse] = useState(false)
  const [runs, setRuns] = useState<readonly Loan[]>([])
  const method = {
    title: ja ? '同じ題名' : 'Same title',
    position: ja ? '2冊目' : 'Second book',
    id: ja ? '番号42' : 'Number 42',
  }
  const rows = runs.map((r) => {
    const marked = lend(r.by, r.reverse).filter((b) => b.marked)
    const label = (id: number) => (id === 42 ? (ja ? '青 42' : 'Blue 42') : ja ? '赤 17' : 'Red 17')
    return {
      trial: method[r.by] + ' · ' + (r.reverse ? '42 → 17' : '17 → 42'),
      wanted: label(42),
      actual: marked.map((b) => label(b.id)).join(' / '),
      match: marked.length === 1 && marked[0]?.id === 42,
    }
  })
  const found = runs.some((r, i) => r.by === 'title' && !rows[i]?.match)
  const switched = runs.some((r, i) => r.by === 'position' && !rows[i]?.match)
  const checked = (flip: boolean) =>
    runs.some((r, i) => r.by === by && r.reverse === flip && rows[i]?.match)
  const done = found && switched && checked(false) && checked(true)
  const current = runs[0]?.by === by && runs[0].reverse === reverse
  return (
    <>
      <section className="st-board">
        <div className="st-shelf" aria-live="polite">
          {lend(by, reverse).map((book) => (
            <div key={book.id} className={`st-book ${book.color}`}>
              <span>
                {book.color === 'blue' ? (ja ? '青' : 'Blue') : ja ? '赤' : 'Red'} {book.id}
              </span>
              <b>{book.title}</b>
              <span>
                {current && book.marked
                  ? ja
                    ? '✓ 貸し出し中'
                    : '✓ On loan'
                  : ja
                    ? '本棚'
                    : 'On shelf'}
              </span>
            </div>
          ))}
        </div>
        <button type="button" className="nb-plain" onClick={() => setReverse(!reverse)}>
          <ArrowLeftRight size={18} aria-hidden="true" />
          {ja ? '本を並べ替える' : 'Swap the books'}
        </button>
        <Options
          legend={ja ? 'どの手がかりで印をつける？' : 'How do we find the copy to mark?'}
          selected={by}
          onSelect={setBy}
          values={[
            ['title', method.title],
            ['position', method.position],
            ['id', method.id],
          ]}
        />
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            setRuns(
              remember(runs, { by, reverse }, (a, b) => a.by === b.by && a.reverse === b.reverse),
            )
          }}
        >
          {ja ? '貸し出してみる' : 'Try lending'}
        </button>
        <p className="st-caption">
          {ja ? '毎回、本棚の2冊から始めます。' : 'Each trial starts with both books on the shelf.'}
        </p>
      </section>
      <Results locale={locale} rows={rows}>
        {!done &&
          (!found
            ? ja
              ? '題名だけで選ぶと、どの本に印がつくかな？'
              : 'What if you match by title alone?'
            : !switched
              ? ja
                ? '2冊目なら大丈夫？ 青い本を先頭にして「2冊目」を試そう。'
                : 'Will “Second book” work? Put the blue book first and try it.'
              : !rows[0]?.match
                ? ja
                  ? '同じ題名でも違っていて、並べ替えても変わらないものを探そう。'
                  : 'Look for something different on each book that stays the same when you sort.'
                : ja
                  ? '同じ手がかりのまま、逆の並びでもう一度貸し出そう。'
                  : 'Keep this method and try lending in the other order.')}
      </Results>
      {done && <Finish {...task} />}
      <Hint locale={locale}>
        {ja
          ? '青い札は移動しても42のまま。色が同じ本が増えても、番号が違えば見分けられるよ。'
          : 'The blue tag stays 42 even when it moves. The number could still work if another blue book arrived.'}
      </Hint>
      <Code
        locale={locale}
        notes={
          ja
            ? 'filter は条件に合う本を全部返します。=== は「同じ？」。i は場所を示し、最初は0、次は1です。'
            : 'filter returns every matching book. === asks “same value?” The position i starts at 0, then 1.'
        }
      >{`const books = [\n${lend(by, reverse)
        .map((b) => `  {title: "Moon", id: ${b.id}}`)
        .join(
          ',\n',
        )}\n]\nconst loans = books.filter(\n  (book, i) => ${tests[by]}\n)\nconsole.log(loans)`}</Code>
    </>
  )
}
