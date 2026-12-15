import { Check } from 'lucide-react'
import { useState } from 'react'

import type { Locale } from '../lesson/types'
import { Board } from './Board'
import { DisplayRule } from './DisplayRule'
import { Dialog } from './Edit'
import { change, visibleItems, type Notebook } from './model'
import { ObjectArt } from './Objects'

export function Lab({
  locale,
  book,
  kind,
  changeRule,
  close,
}: {
  readonly locale: Locale
  readonly book: Notebook
  readonly kind: 'copy' | 'bag'
  readonly changeRule: (hide: boolean) => void
  readonly close: () => void
}) {
  const ja = locale === 'ja'
  return (
    <Dialog
      locale={locale}
      close={close}
      title={
        kind === 'bag'
          ? ja
            ? 'いま、かばんに入ってる？'
            : 'Is it still in the bag?'
          : ja
            ? 'コピーで実験'
            : 'Try a copy'
      }
    >
      {kind === 'copy' ? (
        <Copy
          locale={locale}
          source={book}
          useRule={(hide) => {
            changeRule(hide)
            close()
          }}
        />
      ) : (
        <Bag locale={locale} />
      )}
      <button className="btn nb-mint" type="button" onClick={close}>
        {ja ? '自分のメモに戻る' : 'Back to my list'}
      </button>
    </Dialog>
  )
}

function Copy({
  locale,
  source,
  useRule,
}: {
  readonly locale: Locale
  readonly source: Notebook
  readonly useRule: (hide: boolean) => void
}) {
  const ja = locale === 'ja'
  const [copy, setCopy] = useState(() => change(source, { type: 'clearMarks' }))
  const [all, setAll] = useState(false)
  const [lastId, setLastId] = useState<number>()
  const [reversed, setReversed] = useState<string>()
  const last = copy.items.find((entry) => entry.id === lastId)
  const shown = last && visibleItems(copy, all).includes(last)
  const description = !last
    ? ja
      ? '一つ選んで試してみよう。'
      : 'Pick one item to try.'
    : !shown
      ? ja
        ? `${last.name}が見えなくなりました。どこを見てみる？`
        : `${last.name} is out of view. Where could you look?`
      : last.marked
        ? ja
          ? `${last.name}に「${copy.stamp}」の印が見えます。`
          : `${last.name} shows “${copy.stamp}”.`
        : ja
          ? `${last.name}の印は外れました。`
          : `${last.name} is unchecked.`
  return (
    <>
      <p className="nb-hint">
        {ja
          ? '印を外した練習用のコピーです。試した印は作品に残りません。'
          : 'This copy starts unchecked. Practice checks stay here.'}
      </p>
      <p className="nb-quote">
        <strong>{ja ? 'AIの提案例' : 'Sample AI suggestion'}</strong>
        {ja
          ? '「チェックしても、あとから印を外せます」　本当かな？'
          : '“You can undo a check later.” Does that work here?'}
      </p>
      <Board
        locale={locale}
        book={copy}
        showAll={all}
        onView={setAll}
        toggle={(item) => {
          setLastId(item.id)
          if (item.marked) setReversed(item.name)
          setCopy(change(copy, { type: 'toggle', id: item.id }))
        }}
        notice={description}
      />
      {reversed && (
        <p role="status" className="nb-evidence">
          {ja
            ? `試せたこと　「${reversed}」に印をつけて、外せました。`
            : `Tested here: you checked “${reversed}” and unchecked it.`}
        </p>
      )}
      <details className="nb-lesson">
        <summary>
          {ja ? '初めて使う人にも見つけやすくする' : 'Make it easier for a new user'}
        </summary>
        <p>
          {ja
            ? '「全部」に気づかない人がいたら？　印をつけたまま、見せ方を切り替えてみよう。'
            : 'What if someone misses the All button? Switch views with an item checked.'}
        </p>
        <DisplayRule
          locale={locale}
          hideMarked={copy.hideMarked}
          choose={(hideMarked) => {
            setCopy(change(copy, { type: 'rule', hideMarked }))
            setAll(false)
          }}
        />
        {copy.hideMarked !== source.hideMarked && (
          <button type="button" className="nb-link" onClick={() => useRule(copy.hideMarked)}>
            {ja ? 'この見せ方だけ作品に使う' : 'Apply just this display rule'}
          </button>
        )}
      </details>
    </>
  )
}

type Decision = 'trust' | 'check' | 'unsure'

function Bag({ locale }: { readonly locale: Locale }) {
  const ja = locale === 'ja'
  const [packed, setPacked] = useState(true)
  const [marked, setMarked] = useState(true)
  const [observed, setObserved] = useState(false)
  const [answer, setAnswer] = useState<Decision>()
  function tryState(nextPacked: boolean, nextMarked: boolean) {
    setPacked(nextPacked)
    setMarked(nextMarked)
    if (!nextPacked && nextMarked) setObserved(true)
    setAnswer(undefined)
  }
  const choices = {
    trust: ja ? '印だけで決める' : 'Trust the check',
    check: ja ? '中も確かめる' : 'Look inside too',
    unsure: ja ? 'まだわからない' : 'Not sure yet',
  }
  function feedback() {
    if (!answer) return
    if (answer === 'check') {
      if (!observed)
        return ja
          ? '中を見れば今の状態がわかります。印と中身がちがう場面を作れるかな？'
          : 'Looking inside tells you what’s there now. Can you make the checkmark and the bag disagree?'
      return ja
        ? '中を見れば今の状態がわかります。印はチェックした記録です。玄関にすいとうを置くのも一つの手。明日なら、どんな工夫が合いそう？'
        : 'Looking inside tells you what’s there now. A mark records a check. You could also leave the bottle by the door. What would work for you tomorrow?'
    }
    if (observed)
      return ja
        ? '印があっても、すいとうが外にある場面がありました。今の中身を知るには、どこを見る？'
        : 'You saw the bottle outside with “Packed” still checked. Where can you see what’s in the bag now?'
    if (!marked)
      return ja
        ? 'すいとうはそのままで、印だけつけてみよう。かばんの中も変わるかな？'
        : 'Leave the bottle where it is and check the box. Does that change what’s in the bag?'
    return ja
      ? '印をつけたまま、すいとうを取り出してみよう。提案はまだ使えるかな？'
      : 'With “Packed” checked, take the bottle out. Does the advice still hold?'
  }
  return (
    <>
      <p className="nb-hint">
        {ja
          ? '練習用のかばんです。すいとうを入れて、メモに印をつけました。'
          : 'A practice bag. You packed a bottle and checked it off.'}
      </p>
      <p className="nb-quote">
        <strong>{ja ? 'AIの提案例' : 'Sample AI suggestion'}</strong>
        {ja
          ? '「入れた」にチェックがあるから、かばんを見なくても大丈夫。'
          : '“Packed” is checked, so there’s no need to look inside.'}
      </p>
      <div className="nb-lab">
        <div>
          <div className="nb-bag">
            <ObjectArt kind="bag" packed={packed} />
            {!packed && <ObjectArt kind="bottle" />}
          </div>
          <p role="status">
            {packed ? (ja ? 'かばんの中' : 'Inside') : ja ? 'かばんの外' : 'Outside'}
          </p>
          <button className="btn" type="button" onClick={() => tryState(!packed, marked)}>
            {packed ? (ja ? '取り出す' : 'Take it out') : ja ? '入れる' : 'Put it in'}
          </button>
        </div>
        <div>
          <div className="nb-lab-note">
            {ja ? 'すいとう' : 'Water bottle'}
            <span className="nb-box">{marked && <Check aria-hidden="true" size={20} />}</span>
          </div>
          <p role="status">
            {marked ? (ja ? '「入れた」の印' : 'Marked “Packed”') : ja ? '印なし' : 'No check'}
          </p>
          <button className="btn" type="button" onClick={() => tryState(packed, !marked)}>
            {marked ? (ja ? '印を外す' : 'Uncheck') : ja ? '印をつける' : 'Check'}
          </button>
        </div>
      </div>
      <p className="nb-evidence" role="status">
        {observed
          ? ja
            ? '見つけた場面　すいとうは外。メモは「入れた」。'
            : 'You found a case with the bottle outside and “Packed” still checked.'
          : ja
            ? 'かばんとメモ、片方だけ変えたらどうなる？'
            : 'Try changing just the bag or just the list.'}
      </p>
      <p>
        <strong>{ja ? '出かける前、どうする？' : 'Before you leave, what would you do?'}</strong>
      </p>
      <div className="nb-row nb-decisions">
        {(['trust', 'check', 'unsure'] as const).map((choice) => (
          <button
            type="button"
            key={choice}
            aria-pressed={answer === choice}
            onClick={() => setAnswer(choice)}
          >
            {choices[choice]}
          </button>
        ))}
      </div>
      <p className="nb-hint" role="status">
        {feedback()}
      </p>
    </>
  )
}
