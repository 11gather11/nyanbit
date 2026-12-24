import { Check, CloudSun, LibraryBig, Notebook, RotateCw } from 'lucide-react'
import { useState } from 'react'

import { Choices, SheetTitle } from '@/components/sheet'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import { Hint, Next, Notice } from '../../Frame'
import { ObjectArt } from '../../part1/Items'
import { basic, settings, type Item } from '../../part1/tomorrowModel'

export function ItemsLine({ label, names }: { label: string; names: readonly Item[] }) {
  return (
    <div className="items-line">
      <b>{label}</b>
      <span className="mini-list">
        {names.map((name) => (
          <span key={name}>
            <ObjectArt name={name} />
            {name}
          </span>
        ))}
      </span>
    </div>
  )
}

export function PickItems({ done }: { done: () => void }) {
  const [picked, setPicked] = useState<Item[]>([])
  const [feedback, setFeedback] = useState('')
  function choose(item: Item) {
    setFeedback('')
    setPicked(picked.includes(item) ? picked.filter((v) => item !== v) : [...picked, item])
  }
  function check() {
    if (picked.includes('本'))
      setFeedback('本はもう返しました。もう一度「本」を押すと、選んだ印を外せます。')
    else if (picked.length === 0)
      setFeedback('「毎日」と書いてある絵を、一つずつ押してみましょう。')
    else if (picked.length === 1) setFeedback('もう一つ、「毎日」の物があります。')
    else done()
  }
  return (
    <>
      <SheetTitle>
        <h2>明日の持ち物</h2>
        <Badge>今のメモ</Badge>
      </SheetTitle>
      <p>
        <strong>明日も必要な物</strong>の絵を押します。
      </p>
      <div className="tiles">
        {basic.map((name) => (
          <button
            className="tile"
            onClick={() => choose(name)}
            aria-pressed={picked.includes(name)}
            key={name}
          >
            <span className="tick">
              {picked.includes(name) && <Check aria-hidden size={16} strokeWidth={3.5} />}
            </span>
            <ObjectArt name={name} />
            <b>{name}</b>
            <span>{settings[name]}</span>
          </button>
        ))}
      </div>
      {feedback && <Notice>{feedback}</Notice>}
      <Next onClick={check}>選んだ物を確かめる</Next>
    </>
  )
}

const tabs = [
  { label: '天気予報', address: 'weather', image: CloudSun, content: '明日の天気は晴れです。' },
  { label: '持ち物メモ', address: 'memo', image: Notebook, content: '' },
  { label: '図書館', address: 'library', image: LibraryBig, content: '本の返却を受け付けました。' },
] as const
export function TabPractice({ done }: { done: () => void }) {
  const [index, select] = useState(2)
  const [pressed, setPressed] = useState(false)
  const active = tabs[index] ?? tabs[2]
  return (
    <>
      <h2>「持ち物メモ」を開くには？</h2>
      <p>
        上に並ぶ名札が<strong>タブ</strong>です。この絵の中で、開きたいタブを押してください。
      </p>
      <div className="browser">
        <div className="tabs">
          {tabs.map(({ label }, i) => (
            <button
              key={label}
              aria-pressed={i === index}
              onClick={() => {
                select(i)
                setPressed(true)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="address">
          <RotateCw size={15} aria-hidden />
          https://{active.address}.example/
        </div>
        <div className="site">
          <active.image aria-hidden size={28} />
          {active.address === 'memo' ? '明日の持ち物　鍵・財布・本' : active.content}
        </div>
      </div>
      {active.address === 'memo' ? (
        <>
          <Notice good>
            メモが手前に出ました。「https://」で始まるところが、このページの住所、
            <strong>URL</strong>です。
          </Notice>
          <Next onClick={done}>メモの直し方を考える</Next>
        </>
      ) : pressed ? (
        <Notice>今は「{active.label}」です。ほかのタブを押してみましょう。</Notice>
      ) : null}
      <small>これは練習用の画面です。URLも架空のものです。</small>
    </>
  )
}
export function Scope({ done }: { done: () => void }) {
  const [answer, setAnswer] = useState<string>()
  return (
    <>
      <h2>AIに渡すのは、どこまで？</h2>
      <p>
        この教材では、メモの仕組みといくつかの案をAIに伝えます。下の相談に合う案を一つ選んでもらいます。
      </p>
      <blockquote>「毎日」の物だけ、明日のメモに出したいです。</blockquote>
      <p>
        <strong>PCの中にある写真</strong>も一緒に届くでしょうか。
      </p>
      <Choices>
        {['届く', '届かない', '分からない'].map((choice) => (
          <Button
            variant="secondary"
            aria-pressed={choice === answer}
            key={choice}
            onClick={() => setAnswer(choice)}
          >
            {choice}
          </Button>
        ))}
      </Choices>
      {answer && (
        <>
          <Notice good={answer === '届かない'}>
            ここでは写真は送りません。ほかのアプリでも、何が送られるか確かめましょう。
          </Notice>
          <Next onClick={done}>相談の方法を選ぶ</Next>
        </>
      )}
      <Hint title="コードって何？">
        コンピューターにしてほしいことを、決まった書き方で表した指示です。今回は、AIの選んだ決まりを教材のコードで動かします。
      </Hint>
    </>
  )
}
