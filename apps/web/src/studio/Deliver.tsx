import { useState } from 'react'

import { Link } from '../components/Link'
import { Reveal } from '../components/Reveal'
import type { Locale } from '../lesson/types'
import { Finish, Options, type Task } from './Bench'
import {
  answer,
  cardLimits,
  cleanCard,
  coverage,
  issue,
  parseLine,
  sameCard,
  type Card,
  type FieldTest,
} from './card'
import { CardDownload, explain, OpenCard, Visit } from './CardParts'
import { studioPath } from './catalog'
import { useProject } from './project'
import { revision, revisionText, type Person, type Review, type Spot } from './revision'

export function Deliver(task: Task) {
  const { current } = useProject()
  const { locale } = task
  const ja = locale === 'ja'
  const ready =
    current &&
    !issue(current.draft) &&
    parseLine(current.line) === 'getAll' &&
    (coverage(current.tests, 'getAll').ready ||
      (current.file && sameCard(cleanCard(current.draft), current.file)) ||
      current.review)
  if (!current || !ready)
    return (
      <section className="st-board">
        <h2>{ja ? '使ってみるカードを用意しよう' : 'Bring a card to try'}</h2>
        <p>
          {current
            ? ja
              ? '制作の画面で、選ばない、一つ、二つ以上を試そう。'
              : 'Test none, one and multiple choices in the builder first.'
            : ja
              ? '昨日のファイルを開いて続けられます。カードがまだなら、見本から作れます。'
              : 'Open a card from a previous visit or make one from a template.'}
        </p>
        {!current && <OpenCard locale={locale} />}
        <Link className="btn primary" href={studioPath(locale, 'make')}>
          {current
            ? ja
              ? '制作に戻る'
              : 'Return to the builder'
            : ja
              ? 'カードを作る'
              : 'Make a card'}{' '}
          →
        </Link>
      </section>
    )
  return current.review ? (
    <Revise {...task} review={current.review} />
  ) : (
    <Observe {...task} card={cleanCard(current.draft)} />
  )
}

function people(locale: Locale) {
  return locale === 'ja'
    ? { self: '自分の用事で試した', other: 'ほかの人が試した', standIn: '使う人の役で練習した' }
    : {
        self: 'Tried it for myself',
        other: 'Someone else tried it',
        standIn: 'Practiced as a visitor',
      }
}

function Observe({ locale, card }: Task & { readonly card: Card }) {
  const { change } = useProject()
  const ja = locale === 'ja'
  const [trial, setTrial] = useState<FieldTest>()
  const [person, choose] = useState<Person>()
  const labels = people(locale)
  return (
    <>
      <p>
        {ja
          ? '押す場所を教えず、下のカードだけを見てもらおう。一人なら、使う人の役で試せます。'
          : 'Let someone use the card below without directions. On your own? Take the visitor’s role.'}
      </p>
      <Visit
        card={card}
        locale={locale}
        method="getAll"
        record={setTrial}
        onEdit={() => {
          setTrial(undefined)
          choose(undefined)
        }}
      />
      {trial && (
        <Reveal className="st-board">
          <p className="st-next" role="status">
            {answer(card, trial.received, locale)}
          </p>
          <Options
            legend={ja ? '今、どう試した？' : 'Who tried it?'}
            values={[
              ['self', labels.self],
              ['other', labels.other],
              ['standIn', labels.standIn],
            ]}
            selected={person}
            onSelect={choose}
          />
          <p>
            {ja
              ? '迷った言葉や、もっとはっきり書けそうな所を一つ選ぼう。'
              : 'Pick one spot that caused hesitation or could be clearer.'}
          </p>
          <div className="st-templates">
            {(
              [
                'question',
                ...card.options.map((_, i) => i),
                trial.checked.length ? 'reply' : 'empty',
              ] as const
            ).map((spot) => (
              <button
                type="button"
                key={spot}
                disabled={!person}
                onClick={() => {
                  if (person)
                    change({
                      review: {
                        before: card,
                        trial,
                        person,
                        spot,
                        value: revisionText(card, spot),
                        stage: 'changing',
                      },
                    })
                }}
              >
                <strong>{partName(spot, locale)}</strong>
                <span>{revisionText(card, spot)}</span>
              </button>
            ))}
          </div>
        </Reveal>
      )}
    </>
  )
}

function partName(spot: Spot, locale: Locale) {
  const ja = locale === 'ja'
  if (typeof spot === 'number') return ja ? `選択肢${spot + 1}` : `Choice ${spot + 1}`
  if (spot === 'question') return ja ? '質問' : 'Question'
  if (spot === 'reply') return ja ? '答えの見出し' : 'Answer heading'
  return ja ? '選ばないときの文' : 'Empty message'
}

function Revise({ review, ...task }: Task & { readonly review: Review }) {
  const project = useProject()
  const { locale } = task
  const ja = locale === 'ja'
  const { before, trial, person, spot, value, stage } = review
  const next = revision(review)
  const old = revisionText(before, spot)
  const changing = stage === 'changing'
  const original = stage === 'kept' && review.choice === 'before'
  const choice = original
    ? ja
      ? '元の版を選びました。'
      : 'I kept the original.'
    : ja
      ? '直した版を選びました。'
      : 'I chose the revision.'
  const length = typeof spot === 'number' ? cardLimits.option : cardLimits[spot]
  const action = trial.checked.length
    ? trial.checked.map((n) => (ja ? `${n + 1}番` : `#${n + 1}`)).join(' → ')
    : ja
      ? '何も選ばずに答える'
      : 'Answer with no choices'
  return (
    <>
      <section className="st-board">
        <p className="st-caption">
          {people(locale)[person]} · {action}
        </p>
        <h2>{partName(spot, locale)}</h2>
        <p>{old}</p>
        {changing ? (
          <form
            className="st-stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (next.ok) project.change({ review: { ...review, stage: 'compared' } })
            }}
          >
            <label className="st-field">
              {ja ? '言葉を変えてみよう' : 'Try a clearer phrase'}
              <input
                type="text"
                autoComplete="off"
                value={value}
                maxLength={length * 2}
                onChange={(e) => project.change({ review: { ...review, value: e.target.value } })}
              />
            </label>
            {!next.ok && (
              <p className="st-caption" role="status">
                {next.reason === 'unchanged'
                  ? ja
                    ? '例えば「土曜」を「土曜の朝」にすると、時間の違いも伝えられます。'
                    : 'Try a detail that matters to your visitor, like “Saturday morning” instead of “Saturday”.'
                  : explain(next.reason, locale)}
              </p>
            )}
            <button type="submit" className="btn primary" disabled={!next.ok}>
              {ja ? '同じ押し方で比べる' : 'Replay the same choices'}
            </button>
          </form>
        ) : (
          next.ok && (
            <>
              <div className="st-versions">
                {[
                  {
                    kept: stage === 'kept' && original,
                    name: ja ? '変える前' : 'Before',
                    card: before,
                    test: trial,
                  },
                  {
                    kept: stage === 'kept' && !original,
                    name: ja ? '変えた後' : 'After',
                    card: next.after,
                    test: next.result,
                  },
                ].map((v) => (
                  <div key={v.name} className={v.kept ? 'st-kept' : undefined}>
                    <h3>
                      {v.name}
                      {v.kept && <span> · {ja ? '選んだ版' : 'Kept'}</span>}
                    </h3>
                    <p>{v.card.question}</p>
                    <ul>
                      {v.card.options.map((s, i) => (
                        <li key={s}>
                          {v.test.checked.includes(i) ? '☑' : '☐'} {s}
                        </li>
                      ))}
                    </ul>
                    <p>{answer(v.card, v.test.received, locale)}</p>
                  </div>
                ))}
              </div>
              {stage === 'compared' && (
                <>
                  <p>
                    {ja
                      ? '伝えたいことに近づいたかな？ もう一度、言葉を直しても大丈夫。'
                      : 'Is the change clearer? You can still try different words.'}
                  </p>
                  <div className="st-row">
                    <button
                      className="btn primary"
                      type="button"
                      onClick={() => project.revise('after')}
                    >
                      {ja ? '直した版を使う' : 'Keep this version'}
                    </button>
                    <button type="button" className="btn" onClick={() => project.revise('before')}>
                      {ja ? '元の版を使う' : 'Keep the original'}
                    </button>
                    <button
                      className="nb-plain"
                      type="button"
                      onClick={() => project.change({ review: { ...review, stage: 'changing' } })}
                    >
                      {ja ? '言葉を考え直す' : 'Try another phrase'}
                    </button>
                  </div>
                </>
              )}
            </>
          )
        )}
      </section>
      {stage === 'kept' && next.ok && (
        <Finish {...task}>
          <p>{choice}</p>
          <CardDownload card={original ? before : next.after} locale={locale} />
          <details className="st-manual">
            <summary>{ja ? '次の相談を自分の言葉で' : 'Plan another test'}</summary>
            <p>
              {ja
                ? '試した事実だけで、AIへの相談の下書きを作りました。個人の名前や答えは入っていません。必要なところを書き直して使えます。自動では送りません。'
                : 'Here is a draft for an AI helper, with no names or answers. Edit it first. Nothing is sent automatically.'}
            </p>
            <label className="st-field">
              {ja ? '相談の下書き' : 'Draft question'}
              <textarea
                rows={7}
                defaultValue={
                  ja
                    ? `複数の答えを選べるカードを作りました。\n試した人　${people(locale)[person]}\n操作　${action}\n試しに変えた所　${partName(spot, locale)}\n同じ操作で変更前と後を見比べました。${choice}実際に使いやすくなったかは、これから確かめます。別の使い方で問題を見つけるための質問を、一つだけください。`
                    : `I made a multiple-choice card.\nTrial · ${people(locale)[person]}\nActions · ${action}\nTried changing · ${partName(spot, locale)}\nI compared the same actions before and after the change. ${choice} I still need to check whether it was easier to use. Ask me one question to help find another case to try.`
                }
              />
            </label>
          </details>
          <Link className="text-link" href={studioPath(locale) + '#my-task'}>
            {ja ? '自分の困りごとを試す' : 'Bring your own problem'} →
          </Link>
        </Finish>
      )}
      <button
        type="button"
        className="nb-plain"
        onClick={() => {
          if (
            stage === 'kept' ||
            old === value ||
            confirm(
              ja
                ? 'この言い換えを手放して、使い直しますか？'
                : 'Discard this wording and try the card again?',
            )
          )
            project.change({ review: undefined })
        }}
      >
        {stage === 'kept'
          ? ja
            ? 'もう一度使って直す'
            : 'Test another change'
          : ja
            ? '元のカードでもう一度試す'
            : 'Try the original card again'}
      </button>
      <Link className="text-link" href={studioPath(locale, 'make')}>
        {ja ? '制作に戻る' : 'Back to the builder'} →
      </Link>
    </>
  )
}
