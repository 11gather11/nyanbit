import { RotateCcw } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import * as v from 'valibot'

import { SheetTitle } from '@/components/sheet'
import { Button } from '@/components/ui/button'

import { Frame, Hint, Next, NextChapter } from '../../Frame'
import { Consult } from '../../part1/AskAI'
import { ObjectArt, ObjectRow } from '../../part1/Items'
import {
  attempt,
  basic,
  begin,
  options,
  other,
  ready,
  rules,
  tomorrow,
  type Attempt,
  type Plan,
} from '../../part1/tomorrowModel'
import { useChapter } from '../../progress'
import { chapter } from './chapter'
import {
  Comparison,
  Explain,
  Predict,
  Reason,
  Replay,
  Result,
  SourceLabel,
  Three,
} from './Experiment'
import { ItemsLine, PickItems, Scope, TabPractice } from './Memo'

const state = v.strictObject({
  initial: attempt,
  next: v.nullable(attempt),
  previous: v.optional(attempt),
  earlierAI: v.optional(v.boolean()),
  choice: v.picklist(['use', 'hold', 'undo']),
})
const initial: v.InferOutput<typeof state> = {
  initial: begin('exceptBook', 'sample'),
  next: null,
  choice: 'hold',
}
const example =
  '「毎日」の物だけを明日のメモに出してください。たとえば「今日だけ」の本は出しません。今日の記録はそのままです。'

function sourceSummary(first: Attempt, last: Attempt | null) {
  const source = { ai: 'AIの返事', sample: '教材の見本' }
  if (!last) return source[first.source] + 'をコピーで試しました。'
  if (first.source === last.source)
    return '最初と最後に、' + source[first.source] + 'を試しました。'
  return (
    '最初の案は' + source[first.source] + 'です。最後に試したのは' + source[last.source] + 'です。'
  )
}

function requestAgain(first: Attempt) {
  const saw = {
    exceptBook: '「今日だけ」のハンカチが、明日も出ました。',
    all: '「今日だけ」の本もハンカチも残りました。',
    pair: '「毎日」のハンカチが、明日出ませんでした。',
    daily: 'ハンカチは「毎日」のときだけ出ました。',
  }
  return saw[first.plan] + '品名に関係なく、「毎日」の物だけを明日に出してください。'
}

export default function Tomorrow() {
  const nav = useChapter(chapter, state, initial)
  const [request, setRequest] = useState(example)
  const [followUp, setFollowUp] = useState<{ plan: Plan; text: string }>()
  const { step, data, go } = nav
  const { initial: first, next, choice } = data
  const previous = data.previous ?? first
  const run = next ?? first
  const adopted = choice === 'use' && ready(run)
  const then = other(first.first)
  function scene(
    stage: number,
    title: ReactNode,
    intro: ReactNode,
    content: ReactNode,
    tip?: ReactNode,
  ) {
    return (
      <Frame
        nav={{
          ...nav,
          restart: () => {
            setRequest(example)
            setFollowUp(undefined)
            nav.restart()
          },
        }}
        stage={stage}
        title={title}
        intro={intro}
        tip={tip}
      >
        {content}
      </Frame>
    )
  }
  function reconsider(current: Attempt) {
    go('retry', {
      previous: current,
      next: null,
      choice: 'hold',
      earlierAI: data.earlierAI || current.source === 'ai',
    })
  }
  function judgeFirst() {
    go('reason', { next: null, previous: undefined, choice: 'hold' })
  }
  function ask(retry: boolean) {
    const receive = (result: Attempt) =>
      retry
        ? go('replay', { next: result })
        : go('copy', {
            initial: result,
            previous: undefined,
            next: null,
            choice: 'hold',
            earlierAI: false,
          })
    const followUpText = followUp?.plan === previous.plan ? followUp.text : requestAgain(previous)
    return (
      <Consult
        kind="tomorrow"
        draft={retry ? followUpText : request}
        onEdit={retry ? (text) => setFollowUp({ plan: previous.plan, text }) : setRequest}
        onSample={() => receive(begin(retry ? 'daily' : 'exceptBook', 'sample'))}
        sampleLabel={retry ? '新しい見本を試す' : '送らずに見本で試す'}
        onAnswer={(plan) => receive(begin(plan, 'ai'))}
      />
    )
  }
  function decide() {
    return (
      <>
        <SheetTitle>
          <h2>この案、どうする？</h2>
          <SourceLabel run={run} />
        </SheetTitle>
        <blockquote>{rules[run.plan]}</blockquote>
        <p>
          {ready(run)
            ? 'ハンカチの設定を変えても、希望と合いました。元のメモに移すのは決まりだけです。'
            : 'まだ希望と違う結果があります。元のメモはそのままにしておきましょう。'}
        </p>
        {ready(run) && (
          <Next onClick={() => go('original', { choice: 'use' })}>元のメモでこの決まりを使う</Next>
        )}
        <Button variant={ready(run) ? 'secondary' : 'default'} onClick={() => reconsider(run)}>
          頼み直す
        </Button>
        <Button variant="secondary" onClick={() => go('original', { choice: 'hold' })}>
          いったん保留する
        </Button>
      </>
    )
  }
  switch (step) {
    case 'pick':
      return scene(
        1,
        <>
          返した本が、
          <br />
          <mark>明日のメモ</mark>に。
        </>,
        <>
          図書館で本を返しました。
          <br />
          「毎日」と「今日だけ」は今朝選んだ目印です。
        </>,
        <PickItems done={() => go('goal')} />,
        <>もう一度押すと、選び直せます。</>,
      )
    case 'goal':
      return scene(
        1,
        <>
          今日の記録は、
          <br />
          <mark>そのまま</mark>に。
        </>,
        <>
          明日も持っていくのは、鍵と財布。
          <br />
          今日の本は、あとで見返せるように残します。
        </>,
        <>
          <h2>こうなったらうれしい</h2>
          <ItemsLine label="今日の記録" names={basic} />
          <ItemsLine label="明日の希望" names={tomorrow('daily')} />
          <p>
            直したいのは、<strong>明日も出す物を選ぶ決まり</strong>です。
          </p>
          <Next onClick={() => go('tabs')}>メモのページを探す</Next>
        </>,
      )
    case 'tabs':
      return scene(
        1,
        <>
          メモのページは
          <br />
          <mark>どこだろう？</mark>
        </>,
        <>
          Webページを見るアプリを<strong>ブラウザ</strong>
          といいます。一つの窓で、いくつものページを開けます。
        </>,
        <TabPractice done={() => go('scope')} />,
      )
    case 'scope':
      return scene(
        2,
        <>
          直し方を、
          <br />
          <mark>AIに相談。</mark>
        </>,
        <>
          <strong>生成AI</strong>
          は、言葉で頼むと文章やコンピューターへの指示を作ってくれる道具です。今回は、明日の物を選ぶ決まりを考えてもらいます。
        </>,
        <Scope done={() => go('ask')} />,
      )
    case 'ask':
      return scene(
        2,
        <>
          こんなふうに
          <br />
          <mark>頼んでみよう。</mark>
        </>,
        <>
          まずは教材の見本で試せます。実際のAIにも相談できます。どちらの案も、使う前に自分で確かめましょう。
        </>,
        ask(false),
      )
    case 'copy':
      return scene(
        3,
        <>
          まずは<mark>3品</mark>で<br />
          試してみよう。
        </>,
        <>鍵と財布は「毎日」、本は「今日だけ」。明日のメモには、鍵と財布が残るはずです。</>,
        <Three run={first} done={() => go('select')} />,
      )
    case 'select':
      return scene(
        3,
        <>
          ハンカチは、
          <br />
          <mark>明日も</mark>使う？
        </>,
        <>
          コピーにハンカチを1枚足します。
          <br />
          今日は持っていきました。明日は、あなたの好きなほうを選んでください。
        </>,
        <>
          <h2>どちらから試す？</h2>
          <ObjectRow>
            <ObjectArt name="ハンカチ" />
            <b>ハンカチ</b>
          </ObjectRow>
          {options.map((when) => (
            <Button
              variant="secondary"
              align="between"
              key={when}
              onClick={() =>
                go('predict', { initial: { ...first, first: when, guesses: {} }, next: null })
              }
            >
              {when === '毎日' ? '明日も持っていく' : '明日は持っていかない'}
              <b>{when}</b>
            </Button>
          ))}
        </>,
      )
    case 'predict':
    case 'predictOther': {
      const isFirst = step === 'predict'
      const when = isFirst ? first.first : then
      return scene(
        3,
        isFirst ? (
          <>
            明日のメモに
            <br />
            <mark>出るかな？</mark>
          </>
        ) : (
          <>
            今度は
            <br />
            <mark>逆の設定</mark>で。
          </>
        ),
        <>
          鍵と財布と本は同じまま。ハンカチだけ「{when}」にします。
          <br />
          予想が外れても大丈夫です。
        </>,
        <Predict
          key={when}
          run={first}
          when={when}
          onPick={(answer) =>
            go(isFirst ? 'one' : 'two', {
              initial: { ...first, guesses: { ...(isFirst ? {} : first.guesses), [when]: answer } },
              next: null,
            })
          }
        />,
      )
    }
    case 'one':
    case 'two':
      return scene(
        3,
        <>
          予想と<mark>実際</mark>を<br />
          見てみよう。
        </>,
        <>「こうなりそう」と「こうなってほしい」。同じことも、違うこともあります。</>,
        <Result
          run={first}
          when={step === 'one' ? first.first : then}
          first={step === 'one'}
          done={() => go(step === 'one' ? 'predictOther' : 'compare')}
        />,
      )
    case 'compare':
      return scene(
        3,
        <>
          頼んだとおりに
          <br />
          <mark>動いたかな？</mark>
        </>,
        <>予想が当たっていても、希望と違うことがあります。横に見比べましょう。</>,
        <Comparison run={first} done={() => go('why', { next: null })} />,
      )
    case 'why':
      return scene(
        3,
        <>
          何を見て
          <br />
          <mark>選んだの？</mark>
        </>,
        <>同じハンカチで設定を変えてみると、どんな決まりで選んでいるかが見えてきます。</>,
        <>
          <Explain run={first} />
          {ready(first) ? (
            <Next onClick={judgeFirst}>この案で考える</Next>
          ) : (
            <>
              <Next onClick={() => reconsider(first)}>結果を伝えて頼み直す</Next>
              <Button variant="text" onClick={judgeFirst}>
                いったん保留したい
              </Button>
            </>
          )}
        </>,
      )
    case 'retry':
      return scene(
        3,
        <>
          試して分かった
          <br />
          <mark>事実を添えて。</mark>
        </>,
        <>使った設定と、実際に出た物を伝えます。次の案も、同じ条件で確かめます。</>,
        ask(true),
      )
    case 'replay':
      return scene(
        3,
        <>
          もう一度、
          <br />
          <mark>同じ条件</mark>で。
        </>,
        <>直したかったところと、初めからうまくいったところ。どちらも確かめましょう。</>,
        <Replay
          previous={previous}
          run={run}
          onTry={(when) =>
            nav.change({ next: { ...run, guesses: { ...run.guesses, [when]: '再試行' } } })
          }
          done={() => go('reason')}
        />,
      )
    case 'reason':
      return scene(
        4,
        <>
          どの結果を
          <br />
          <mark>手がかり</mark>にする？
        </>,
        <>鍵や財布と同じように、ほかの物でも使えそうですか。試して分かったことを一つ選びます。</>,
        <Reason run={run} done={() => go('decide')} />,
      )
    case 'decide':
      return scene(
        4,
        <>
          ここからは
          <br />
          <mark>あなたの判断。</mark>
        </>,
        <>
          見本でもAIの返事でも、試した結果が判断の材料です。気になることがあれば、今は決めずにおけます。
        </>,
        decide(),
      )
    case 'original':
      return scene(
        4,
        <>
          元のメモを
          <br />
          <mark>見てみよう。</mark>
        </>,
        <>ハンカチは実験に使ったコピーだけ。今日の本は、元のメモに残っています。</>,
        <>
          <h2>
            {adopted
              ? '決まりを使った後'
              : choice === 'undo'
                ? '前の決まりに戻しました'
                : '今回は保留しました'}
          </h2>
          <ItemsLine label="今日の記録" names={basic} />
          <ItemsLine label="明日のメモ" names={adopted ? tomorrow(run.plan) : basic} />
          <Next onClick={() => go('end')}>第1章を振り返る</Next>
          {adopted ? (
            <Button variant="secondary" onClick={() => nav.change({ choice: 'undo' })}>
              <RotateCcw size={18} aria-hidden />
              前の決まりに戻す
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => go('decide')}>
              もう一度決める
            </Button>
          )}
        </>,
      )
    case 'end':
      return scene(
        4,
        <>
          第1章
          <br />
          <mark>ここでひと休み。</mark>
        </>,
        next ? (
          <>ハンカチの設定を変えて試しました。次の案も同じ条件で確かめました。</>
        ) : (
          <>3品で試した後、ハンカチを足して「毎日」と「今日だけ」を比べました。</>
        ),
        <>
          <h2>今回、確かめたこと</h2>
          <p>
            {sourceSummary(first, next)}
            {data.earlierAI &&
              first.source === 'sample' &&
              run.source === 'sample' &&
              '途中でAIの返事も受け取りました。'}
            {adopted
              ? '「毎日」の物を出す決まりを使いました。'
              : choice === 'undo'
                ? '一度試し、前の決まりに戻しました。'
                : '今回は元のメモを変えずに保留しました。'}
          </p>
          <Hint title="どの結果が決め手だった？">
            「私が選んだのは〇〇。なぜなら、ハンカチを〇〇にしたら…」と声に出すか、紙に一言書いてみましょう。
          </Hint>
          <p>次は、雨の日の持ち物を使って、PCでコピーを作ります。</p>
          <NextChapter id="files" />
        </>,
      )
  }
}
