import { Bell, MailOpen } from 'lucide-react'
import { useState } from 'react'

import { Code, Finish, Hint, Options, remember, Results, type Task } from './Bench'
import { mail, readMail, type BellAt, type Delivery, type Sound } from './demos'

type Try = { readonly bell: BellAt; readonly letters: Delivery }

export function Mail(task: Task) {
  const { locale } = task
  const ja = locale === 'ja'
  const [bell, setBell] = useState<BellAt>('inside')
  const [letters, setLetters] = useState<Delivery>('one')
  const [runs, setRuns] = useState<readonly Try[]>([])
  const when = {
    before: ja ? '読む前' : 'Before reading',
    inside: ja ? '一通ごと' : 'Each letter',
    after: ja ? '読み終わった後' : 'After the loop',
  }
  const amount = {
    one: ja ? '一通' : 'One',
    pair: ja ? '二通' : 'Two',
    empty: ja ? '手紙なし' : 'No letters',
  }
  const labels = {
    Mochi: ja ? 'もち' : 'Mochi',
    Kinako: ja ? 'きなこ' : 'Kinako',
    bell: ja ? 'チリン' : 'Ding',
  }
  const words = (items: readonly Sound[]) =>
    items.map((s) => labels[s]).join(' → ') || (ja ? 'しずか…' : 'Silence…')
  const rows = runs.map((r) => {
    const events = readMail(r.bell, r.letters)
    const wanted = words([...mail[r.letters], 'bell'])
    const actual = words(events)
    return {
      trial: when[r.bell] + ' · ' + amount[r.letters],
      wanted,
      actual,
      match: actual === wanted,
    }
  })
  const checked = (input: Delivery) =>
    runs.some((r, i) => r.bell === bell && r.letters === input && rows[i]?.match)
  const failed = runs.some((r, i) => r.bell === 'inside' && !rows[i]?.match)
  const done = failed && checked('one') && checked('pair') && checked('empty')
  const last = runs[0]
  const ring = `console.log("${labels.bell}")`
  return (
    <>
      <section className="st-board">
        <Options
          legend={ja ? '今日のポスト' : 'Today’s mailbox'}
          selected={letters}
          onSelect={setLetters}
          values={[
            ['one', amount.one],
            ['pair', amount.pair],
            ['empty', amount.empty],
          ]}
        />
        <div className="st-post">
          {mail[letters].map((name) => (
            <span key={name}>
              <MailOpen aria-hidden="true" size={24} />
              {labels[name]}
            </span>
          ))}
          {letters === 'empty' && <b>{ja ? 'からっぽ' : 'Empty'}</b>}
        </div>
        <Options
          legend={ja ? 'ベルの行を置く場所' : 'Where should the bell go?'}
          selected={bell}
          onSelect={setBell}
          values={[
            ['before', when.before],
            ['inside', when.inside],
            ['after', when.after],
          ]}
        />
        <div className="st-loop">
          {bell === 'before' && <BellLine ja={ja} />}
          <div>
            <strong>{ja ? '手紙の数だけくり返す' : 'Repeat for each letter'}</strong>
            <p>
              <MailOpen size={18} aria-hidden="true" />
              {ja ? '差出人を読む' : 'Read the sender'}
            </p>
            {bell === 'inside' && <BellLine ja={ja} />}
          </div>
          {bell === 'after' && <BellLine ja={ja} />}
        </div>
        <button
          type="button"
          className="btn primary"
          onClick={() =>
            setRuns(
              remember(
                runs,
                { bell, letters },
                (a, b) => a.bell === b.bell && a.letters === b.letters,
              ),
            )
          }
        >
          {ja ? 'ポストを調べる' : 'Check the mailbox'}
        </button>
      </section>
      <Results locale={locale} rows={rows}>
        {!done &&
          (!failed
            ? ja
              ? '一通の日だけでは違いが見えないよ。「一通ごと」で手紙の数を変えてみよう。'
              : 'One letter can hide the difference. Try “Each letter” with a different delivery.'
            : last?.bell === 'before' && last.letters !== 'empty'
              ? ja
                ? '一度だけ鳴ったね。読み終わった合図になったかな？'
                : 'It rang once. Did it wait until the letters had been read?'
              : last?.bell === 'inside' && last.letters === 'pair'
                ? ja
                  ? '二通だと、ベルも二度鳴ったね。一度にしたい行を、くり返しの外に出してみよう。'
                  : 'Two letters rang the bell twice. Try moving the bell outside the loop.'
                : last?.bell !== 'after'
                  ? ja
                    ? '手紙がない日は、くり返しの中には入らないよ。外に出してみよう。'
                    : 'With no letters the loop body never runs. Try moving the bell outside.'
                  : ja
                    ? `同じ場所のまま、あと「${!checked('empty') ? amount.empty : !checked('pair') ? amount.pair : amount.one}」も調べよう。`
                    : `Keep the bell there and test “${!checked('empty') ? amount.empty : !checked('pair') ? amount.pair : amount.one}”.`)}
      </Results>
      {done && <Finish {...task} />}
      <Hint locale={locale}>
        {ja
          ? '一通もない日と二通ある日を比べよう。どちらも最後に「チリン」が一つなら注文どおり。'
          : 'Compare zero and two letters. Both should end with a single ding.'}
      </Hint>
      <Code
        locale={locale}
        notes={
          ja
            ? 'for から始まる行で一通受け取ります。{ } の間だけがくり返されるところです。'
            : 'The for line picks up one letter at a time. Only the lines between the braces repeat.'
        }
      >
        {[
          `const letters = ${JSON.stringify(mail[letters].map((n) => labels[n]))}`,
          ...(bell === 'before' ? [ring] : []),
          'for (const sender of letters) {',
          '  console.log(sender)',
          ...(bell === 'inside' ? ['  ' + ring] : []),
          '}',
          ...(bell === 'after' ? [ring] : []),
        ].join('\n')}
      </Code>
    </>
  )
}

function BellLine({ ja }: { readonly ja: boolean }) {
  return (
    <p className="st-bell">
      <Bell size={18} aria-hidden="true" />
      {ja ? 'ベルを鳴らす' : 'Ring once'}
    </p>
  )
}
