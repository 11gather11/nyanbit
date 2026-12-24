import { useState } from 'react'

import { Choices, SheetTitle } from '@/components/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Callout, CalloutRow } from '@/components/ui/callout'

import { Hint, Next, Notice } from '../../Frame'
import { ObjectArt, ObjectRow } from '../../part1/Items'
import {
  basic,
  items,
  observe,
  options,
  other,
  predictions,
  ready,
  rules,
  tomorrow,
  type Attempt,
  type When,
  type Prediction,
} from '../../part1/tomorrowModel'
import { ItemsLine } from './Memo'

export function SourceLabel({ run }: { run: Attempt }) {
  return <Badge>{run.source === 'ai' ? 'AIからの返事' : '教材の見本'}</Badge>
}

export function Three({ run, done }: { run: Attempt; done: () => void }) {
  const [tested, test] = useState(false)
  return (
    <>
      <SheetTitle>
        <h2>コピーの「明日」</h2>
        <SourceLabel run={run} />
      </SheetTitle>
      <ItemsLine label="元のメモ" names={basic} />
      {tested ? (
        <>
          <ItemsLine label="コピー" names={tomorrow(run.plan)} />
          <Notice>
            {run.plan === 'all' ? '本も出ています。' : '本が消えました。'}
            今日の記録は、どちらも3品のままです。
          </Notice>
          <Next onClick={done}>ほかの品でも試す</Next>
          <Hint title="提案された決まりを読む">{rules[run.plan]}</Hint>
        </>
      ) : (
        <>
          <p>
            元のメモをもう一つ作ったものが<strong>コピー</strong>
            です。まずはコピーで、提案された決まりを動かします。
          </p>
          <Next onClick={() => test(true)}>コピーで試す</Next>
        </>
      )}
    </>
  )
}

export function Predict({
  run,
  when,
  onPick,
}: {
  run: Attempt
  when: When
  onPick: (answer: Prediction) => void
}) {
  return (
    <>
      <SheetTitle>
        <h2>コピーで予想しよう</h2>
        <SourceLabel run={run} />
      </SheetTitle>
      <ObjectRow>
        <ObjectArt name="ハンカチ" />
        <div>
          ハンカチ　<b>{when}</b>
          <small>希望は、明日{when === '毎日' ? 'も出る' : 'は出ない'}こと。</small>
        </div>
      </ObjectRow>
      <p>さっきの案で動かすと、ハンカチは明日のメモに…</p>
      <Choices>
        {predictions.map((choice) => (
          <Button variant="secondary" key={choice} onClick={() => onPick(choice)}>
            {choice}
          </Button>
        ))}
      </Choices>
    </>
  )
}

export function Result({
  run,
  when,
  done,
  first,
}: {
  run: Attempt
  when: When
  done: () => void
  first: boolean
}) {
  const { wanted, actual, shown } = observe(run.plan, when)
  const prediction = run.guesses[when]
  const result = shown ? '出る' : '出ない'
  return (
    <>
      <SheetTitle>
        <h2>ハンカチは「{when}」</h2>
        <SourceLabel run={run} />
      </SheetTitle>
      <p>
        あなたの予想　<b>{prediction}</b>
      </p>
      <ItemsLine label="希望" names={wanted} />
      <ItemsLine label="実際" names={actual} />
      <p>
        {prediction === 'まだ分からない'
          ? '実際の動きが見えました。'
          : prediction === result
            ? '予想と同じ動きでした。'
            : '予想とは違う動きでした。'}
        希望とも同じでしょうか。
      </p>
      <Next onClick={done}>{first ? '「' + other(when) + '」でも試す' : '2回の結果を比べる'}</Next>
    </>
  )
}

export function Comparison({ run, done }: { run: Attempt; done: () => void }) {
  const [row, pickRow] = useState<When | 'both' | 'none'>()
  const [item, pickItem] = useState<string>()
  const count = options.filter((when) => observe(run.plan, when).mismatch.length).length
  const matches =
    row === 'both'
      ? count === 2
      : row === 'none'
        ? count === 0
        : row !== undefined && count === 1 && observe(run.plan, row).mismatch.length > 0
  const which = options.find(
    (when) =>
      (row === 'both' || row === when) &&
      observe(run.plan, when).mismatch.some((name) => name === item),
  )
  const found = matches && (row === 'none' || which !== undefined)
  return (
    <>
      <SheetTitle>
        <h2>希望と違うのは？</h2>
        <SourceLabel run={run} />
      </SheetTitle>
      <table>
        <caption>明日のメモを比べる</caption>
        <thead>
          <tr>
            <th>ハンカチ</th>
            <th>希望</th>
            <th>実際</th>
          </tr>
        </thead>
        <tbody>
          {options.map((when) => {
            const { actual, wanted } = observe(run.plan, when)
            return (
              <tr key={when}>
                <th>{when}</th>
                <td>{wanted.join('・')}</td>
                <td>{actual.join('・')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <Choices even>
        {([...options, 'both', 'none'] as const).map((choice) => (
          <Button
            variant="secondary"
            key={choice}
            aria-pressed={row === choice}
            onClick={() => {
              pickRow(choice)
              pickItem(undefined)
            }}
          >
            {choice === 'both' ? '両方の行' : choice === 'none' ? 'どちらも同じ' : choice + 'の行'}
          </Button>
        ))}
      </Choices>
      {row && !matches && (
        <Notice>一行ずつ「希望」と「実際」を横に見比べて、品名が違う行を探してみましょう。</Notice>
      )}
      {matches && row !== 'none' && (
        <>
          <p>違った品を一つ押しましょう。</p>
          <Choices>
            {items.map((name) => (
              <Button
                variant="secondary"
                key={name}
                aria-pressed={item === name}
                onClick={() => pickItem(name)}
              >
                {name}
              </Button>
            ))}
          </Choices>
          {item && !found && (
            <Notice>{item}は両方にありますか？　片方にしかない品を選んでください。</Notice>
          )}
        </>
      )}
      {found && (
        <>
          <Notice good>
            {row === 'none'
              ? 'この2回は、どちらも希望と同じです。'
              : '見つけました。「' + which + '」の' + item + 'が違います。'}
          </Notice>
          <Next onClick={done}>どんな決まりだった？</Next>
        </>
      )}
    </>
  )
}

export function Explain({ run }: { run: Attempt }) {
  const why = {
    daily: '品名に関係なく、「毎日」かどうかを見ています。',
    pair: '品名で選んでいたので、「毎日」のハンカチも出ませんでした。',
    exceptBook: '品名で選んでいたので、「今日だけ」のハンカチも出ました。',
    all: '品ごとの設定を見ていないので、本もハンカチも毎回出ました。',
  }
  return (
    <>
      <SheetTitle>
        <h2>使った決まり</h2>
        <SourceLabel run={run} />
      </SheetTitle>
      <blockquote>{rules[run.plan]}</blockquote>
      <p>{why[run.plan]}</p>
      <table>
        <caption>明日のハンカチ</caption>
        <thead>
          <tr>
            <th>設定</th>
            <th>希望</th>
            <th>実際</th>
          </tr>
        </thead>
        <tbody>
          {options.map((when) => (
            <tr key={when}>
              <th>{when}</th>
              <td>{when === '毎日' ? '出る' : '出ない'}</td>
              <td>{observe(run.plan, when).shown ? '出る' : '出ない'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

export function Replay({
  previous,
  run,
  onTry,
  done,
}: {
  previous: Attempt
  run: Attempt
  onTry: (when: When) => void
  done: () => void
}) {
  const complete = options.every((when) => Boolean(run.guesses[when]))
  return (
    <>
      <SheetTitle>
        <h2>もう一度、コピーで</h2>
        <SourceLabel run={run} />
      </SheetTitle>
      <p>前の案と同じ持ち物で、新しい案を試しましょう。ハンカチの設定だけを変えます。</p>
      <table>
        <caption>明日の持ち物</caption>
        <thead>
          <tr>
            <th>設定</th>
            <th>前の案</th>
            <th>新しい案</th>
          </tr>
        </thead>
        <tbody>
          {options.map((when) => (
            <tr key={when}>
              <th>{when}</th>
              <td>{tomorrow(previous.plan, when).join('・')}</td>
              <td>
                {run.guesses[when] ? (
                  tomorrow(run.plan, when).join('・')
                ) : (
                  <Button variant="mini" onClick={() => onTry(when)} aria-label={when + 'で試す'}>
                    試す
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {complete ? (
        <>
          <blockquote>{rules[run.plan]}</blockquote>
          <Notice good={ready(run)}>
            {ready(run) ? 'どちらも希望どおりです。' : 'まだ希望と違います。'}3品で試すと、明日は
            {tomorrow(run.plan).join('・')}です。
          </Notice>
          <Next onClick={done}>結果をもとに決める</Next>
        </>
      ) : (
        <small>「試す」を押したところから、結果が出ます。</small>
      )}
    </>
  )
}

export function Reason({ run, done }: { run: Attempt; done: () => void }) {
  const [answer, setAnswer] = useState<string>()
  const yes = ready(run)
  const reasons = [
    '3品で試すと、鍵と財布が残った',
    'ハンカチは「毎日」のときだけ残った',
    'まだ希望と違うところがあった',
  ]
  const feedback =
    answer === reasons[0]
      ? '3品だけでは、ほかの品も選べるか分かりません。ハンカチの結果はどうでしたか。'
      : 'ハンカチは「毎日」で出て、「今日だけ」で消えたでしょうか。'
  const correct = answer === reasons[yes ? 1 : 2]
  return (
    <>
      <SheetTitle>
        <h2>何が決め手になる？</h2>
        <SourceLabel run={run} />
      </SheetTitle>
      <Callout variant="success">
        <p>ハンカチは明日のメモに…</p>
        {(['毎日', '今日だけ'] as const).map((when) => (
          <CalloutRow key={when}>
            <b>{when}</b>
            <span>{observe(run.plan, when).shown ? '出た' : '出なかった'}</span>
          </CalloutRow>
        ))}
      </Callout>
      {reasons.map((option) => (
        <Button
          variant="secondary"
          align="start"
          key={option}
          aria-pressed={answer === option}
          onClick={() => setAnswer(option)}
        >
          {option}
        </Button>
      ))}
      {answer &&
        (correct ? <Next onClick={done}>使うかどうかを決める</Next> : <Notice>{feedback}</Notice>)}
    </>
  )
}
