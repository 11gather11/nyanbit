import { ArrowRight, Pencil, RefreshCw } from 'lucide-react'
import { useRef, useState } from 'react'

import { Link } from '../components/Link'
import { useFocusAfterUpdate } from '../lib/useFocusAfterUpdate'
import { useNotebook } from '../notebook/session'
import { notebookPath } from '../notebook/starters'
import { Code, Finish, Hint, Options, remember, Results, type Task } from './Bench'
import {
  answer,
  cleanCard,
  coverage,
  issue,
  parseLine,
  readLine,
  sameTest,
  sizes,
  sizeOf,
  starters,
  testCard,
  type Card,
  type FieldTest,
} from './card'
import { CardDownload, explain, Fields, OpenCard, Visit } from './CardParts'
import { studioPath } from './catalog'
import { useProject } from './project'
import { revisionText } from './revision'

export function Make(task: Task) {
  const project = useProject()
  const { locale } = task
  const ja = locale === 'ja'
  const heading = useRef<HTMLHeadingElement>(null)
  const afterUpdate = useFocusAfterUpdate()
  function focus() {
    afterUpdate(() => {
      heading.current?.focus({ preventScroll: true })
      heading.current?.scrollIntoView({ block: 'start' })
    })
  }
  const current = project.current
  if (!current) return <Start {...task} />
  const pending = current.review
  if (pending && pending.stage !== 'kept') {
    return (
      <section className="st-board">
        <h2>{ja ? '言葉を直している途中です' : 'A wording change is in progress'}</h2>
        <p>
          {ja
            ? '使い直したときの記録が残っています。言葉を比べてから、カードの続きを作れます。'
            : 'Your test and your new wording are here. You can compare the versions before editing the rest of the card.'}
        </p>
        <Link href={studioPath(locale, 'deliver')} className="btn primary">
          {ja ? '言い換えに戻る' : 'Continue my change'} <ArrowRight size={18} aria-hidden="true" />
        </Link>
        <button
          type="button"
          className="nb-plain"
          onClick={() => {
            if (
              pending.value === revisionText(pending.before, pending.spot) ||
              confirm(
                ja
                  ? '比べている言葉を手放しますか？　元のカードは残ります。'
                  : 'Discard the new wording? Your original card will stay here.',
              )
            ) {
              project.change({ review: undefined, stage: 'edit' })
            }
          }}
        >
          {ja ? '言い換えをやめて元のカードを編集' : 'Drop the change and edit the original'}
        </button>
      </section>
    )
  }
  const editing = current.stage === 'edit'
  return (
    <>
      <h2 ref={heading} tabIndex={-1} className="st-heading">
        {editing
          ? ja
            ? 'カードに書くこと'
            : 'Design your card'
          : ja
            ? '自分で動かす'
            : 'Try your app'}
      </h2>
      {editing ? (
        <section className="st-board">
          <p>
            {ja
              ? '使う人が迷わないように、一つ、自分の言葉に変えてみよう。'
              : 'Who will use it? Change a phrase to make the card clear to them.'}
          </p>
          <Fields locale={locale} card={current.draft} edit={project.edit} />
          <button
            type="button"
            className="btn primary"
            disabled={!!issue(current.draft)}
            onClick={() => {
              project.change({ stage: 'try' })
              focus()
            }}
          >
            {ja ? 'カードを試す' : 'Try my card'} <ArrowRight size={18} aria-hidden="true" />
          </button>
          <p className="st-caption">
            {ja
              ? '次の画面で3通り試すとファイルにできます。名前や連絡先は書かなくて大丈夫。'
              : 'Try three cases on the next screen to make a file. Leave out names and contact details.'}
          </p>
        </section>
      ) : (
        <>
          <button
            className="nb-plain"
            type="button"
            onClick={() => {
              project.change({ stage: 'edit' })
              focus()
            }}
          >
            <Pencil size={17} aria-hidden="true" />
            {ja ? '書き直す' : 'Edit the card'}
          </button>
          <TryCard {...task} card={cleanCard(current.draft)} />
        </>
      )}
      <div>
        <p className="st-caption">
          {project.dirty
            ? ja
              ? '編集中のカードは、このタブを閉じると消えます。'
              : 'Your draft lasts until you close this tab.'
            : ja
              ? 'ファイルで開き直せます。選んだ答えは残りません。'
              : 'You can return with the card file. Selections are temporary.'}
        </p>
        <button
          type="button"
          className="nb-plain"
          onClick={() => {
            if (
              !project.dirty ||
              confirm(
                ja
                  ? '編集中のカードを手放しますか？　保存していない内容は戻せません。'
                  : 'Discard this draft? You will lose any changes you have not downloaded.',
              )
            )
              project.discard()
          }}
        >
          {ja ? '別のカードを作る・開く' : 'Start or open another card'}
        </button>
      </div>
    </>
  )
}

function Start({ locale }: Task) {
  const { current } = useNotebook()
  const { start } = useProject()
  const ja = locale === 'ja'
  const templates = starters(locale)
  const labels = {
    days: ja ? '友だちと予定を決める' : 'Plan a day with friends',
    shop: ja ? '家族の買い物を聞く' : 'Pick up groceries',
    help: ja ? 'お手伝いを募る' : 'Find helpers',
    blank: ja ? '白紙から作る' : 'Start from scratch',
  }
  const fromList = {
    ...templates.blank,
    question: ja ? 'どれが必要？' : 'Which ones do you need?',
    options: current?.book.items.map((i) => i.name) ?? [],
  }
  const problem = current && issue(fromList)
  return (
    <section className="st-board">
      <h2>{ja ? '使いたい場面を決めよう' : 'Choose a task'}</h2>
      <p>
        {ja
          ? '一つの画面を見せ合って使う道具です。相手の答えを集めたり、他の端末に届けたりはしません。'
          : 'Share one screen to see someone’s choices. The card doesn’t collect replies or send them to another device.'}
      </p>
      <div className="st-templates">
        {(['days', 'shop', 'help', 'blank'] as const).map((id) => (
          <button key={id} type="button" onClick={() => start(templates[id])}>
            <strong>
              {labels[id]} <ArrowRight size={17} aria-hidden="true" />
            </strong>
            <span>
              {templates[id].question ||
                (ja ? '質問も答えも自分で決める' : 'Write your own question and answers')}
            </span>
          </button>
        ))}
        {current && !problem && (
          <button type="button" onClick={() => start(fromList)}>
            <strong>{ja ? 'メモの項目を選択肢にする' : 'Use my checklist as choices'} →</strong>
            <span>
              {current.book.title} · {ja ? '印は移しません' : 'Check marks stay behind'}
            </span>
          </button>
        )}
      </div>
      {problem && (
        <p className="st-caption">
          <strong>{ja ? 'メモの項目を使いたいとき' : 'Using your checklist'}</strong>
          <br />
          {explain(problem, locale)}{' '}
          <Link href={notebookPath(locale)} className="text-link">
            {ja ? 'メモを直す' : 'Edit my list'} →
          </Link>
        </p>
      )}
      <OpenCard locale={locale} />
    </section>
  )
}

function TryCard({ card, ...task }: Task & { readonly card: Card }) {
  const project = useProject()
  const { locale } = task
  const ja = locale === 'ja'
  const [full, setFull] = useState(false)
  const current = project.current
  if (!current) return null
  const { line, tests } = current
  const method = parseLine(line)
  const status = method && coverage(tests, method)
  const tested = (test: FieldTest) => project.change({ tests: remember(tests, test, sameTest) })
  const kinds = {
    none: ja ? '選ばない' : 'None',
    one: ja ? '一つ' : 'One',
    many: ja ? '二つ以上' : 'Two or more',
  }
  const rows = tests.map((test) => ({
    trial: `${test.method} · ${kinds[sizeOf(test.checked)]}`,
    actual: answer(card, test.received, locale),
    wanted: answer(card, test.expected, locale),
    match: test.match,
  }))
  const older = tests.filter((t) => t.method !== method)
  const replay = () => {
    if (!method) return
    let next: readonly FieldTest[] = tests
    for (const previous of older.toReversed()) {
      next = remember(next, testCard(card, method, previous.checked), sameTest)
    }
    project.change({ tests: next })
  }
  return (
    <>
      <section className="st-board">
        <h2>{ja ? '選んだ答えを読む1行' : 'Read the chosen answers'}</h2>
        {full ? (
          <label className="st-field">
            {ja ? '読み取る1行' : 'Line to read the form'}
            <input
              className="st-line"
              type="text"
              spellCheck={false}
              autoCapitalize="none"
              maxLength={120}
              value={line}
              onChange={(e) => project.change({ line: e.target.value })}
            />
          </label>
        ) : (
          <>
            <Options
              legend={ja ? '使う道具' : 'Choose a method'}
              selected={method}
              values={[
                ['get', <code>get</code>],
                ['getAll', <code>getAll</code>],
              ]}
              onSelect={(v) => project.change({ line: readLine(v) })}
            />
            <pre className="st-source">
              <code>{line}</code>
            </pre>
          </>
        )}
        {!method && (
          <p role="alert" className="st-error">
            {ja
              ? 'この欄では const picks = form. の次に get か getAll、最後に ("answer") を書きます。半角の記号で試そう。'
              : 'Use const picks = form. then get or getAll, followed by ("answer"). Use straight quotes.'}
          </p>
        )}
        <button
          className="nb-plain"
          type="button"
          onClick={() => {
            if (full && !method) project.change({ line: readLine('get') })
            setFull(!full)
          }}
        >
          {full
            ? ja
              ? '部品に戻す'
              : 'Use the buttons'
            : ja
              ? '1行を自分で書く'
              : 'Write the line myself'}
        </button>
        <p className="st-caption">
          {ja
            ? 'form は用紙から作った記録。answer は答えの欄の名前です。この1行を読み取って、選んだ道具を使います。'
            : 'form is the data from the card. The answer fields are named answer. We read this one line and call the chosen method.'}
        </p>
        {older.length > 0 && method && (
          <button type="button" className="btn" onClick={replay}>
            <RefreshCw size={17} aria-hidden="true" />
            {ja ? '前の選び方でもう一度' : 'Replay earlier choices'}
          </button>
        )}
      </section>
      <div className="st-checks">
        {sizes.map((kind) => (
          <span key={kind} className={status?.verified.has(kind) ? 'met' : ''}>
            {status?.verified.has(kind) ? '✓' : '○'} {kinds[kind]}
          </span>
        ))}
      </div>
      <Visit
        card={card}
        locale={locale}
        method={method ?? 'get'}
        record={tested}
        disabled={!method}
      />
      <Results locale={locale} rows={rows}>
        {!status?.ready &&
          (method && tests[0]?.method !== method
            ? ja
              ? '上の1行を変えたよ。前の選び方でもう一度試してね。'
              : 'The line changed. Replay your earlier choices.'
            : !rows[0]?.match
              ? ja
                ? '選んだものが一つしか見えないね。上の1行を変えて、同じ選び方で試そう。'
                : 'Only one choice came through. Change the line above, then replay the same choices.'
              : ja
                ? '○が残っている選び方も試してみよう。'
                : 'Try a case still marked with a circle.')}
      </Results>
      {status?.ready && (
        <Finish {...task}>
          <CardDownload card={card} locale={locale} />
        </Finish>
      )}
      <Hint locale={locale}>
        <p>
          {ja
            ? '印を外して答える。一つで答える。二つ選んで答える。いつも選んだものが全部出たかな？'
            : 'Try none, then one, then two. Did every choice come through?'}
        </p>
        <Link className="text-link" href={studioPath(locale, 'form')}>
          {ja ? '受付の相談で試す' : 'Practice with the fair form'} →
        </Link>
      </Hint>
      {method && (
        <Code
          locale={locale}
          notes={
            ja
              ? '一つの答えは一覧に入れ、何もなければ空の一覧にそろえます。for の中で一つずつ表示します。'
              : 'Turn a single choice into a list, and no choice into an empty list. The loop prints each one.'
          }
        >{`const form = new FormData(card)\n${line}\nconst items = Array.isArray(picks)\n  ? picks\n  : picks === null ? [] : [picks]\nif (items.length === 0) {\n  console.log(${JSON.stringify(card.empty)})\n} else {\n  console.log(${JSON.stringify(card.reply)})\n  for (const item of items) {\n    console.log(item)\n  }\n}`}</Code>
      )}
    </>
  )
}
