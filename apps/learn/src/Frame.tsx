import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  House,
  List,
  RotateCcw,
  X,
} from 'lucide-react'
import {
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'

import { lessonPath, chapters, parts, partOf, type Chapter } from './course'
import { Illustration } from './Illustration'
import type { Navigation } from './progress'

type DialogName = 'contents' | 'help' | 'restart' | 'replace'
type Props = {
  nav: Navigation
  stage: number
  title: ReactNode
  intro: ReactNode
  tip?: ReactNode
  children: ReactNode
}

export function Next({
  children,
  onClick,
  disabled = false,
}: {
  children: ReactNode
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button className="primary" disabled={disabled} onClick={onClick}>
      {children}
      <ArrowRight aria-hidden size={21} />
    </button>
  )
}

export function NextChapter({ id }: { id: Chapter }) {
  const index = chapters.findIndex((c) => c.id === id)
  return (
    <Link className="primary" to={lessonPath} params={{ chapter: id, scene: undefined }}>
      第{index + 1}章へ
      <ArrowRight aria-hidden size={21} />
    </Link>
  )
}

export function Hint({
  children,
  title = 'ヒントを見る',
}: {
  children: ReactNode
  title?: string
}) {
  return (
    <details className="hint">
      <summary>
        <CircleHelp aria-hidden size={17} />
        {title}
        <ChevronRight aria-hidden size={17} />
      </summary>
      <div>{children}</div>
    </details>
  )
}

export function Notice({ children, good = false }: { children: ReactNode; good?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const notice = ref.current
    if (!notice || !children) return
    const next = notice.nextElementSibling
    const showNext =
      next &&
      next.matches('.primary') &&
      next.getBoundingClientRect().bottom - notice.getBoundingClientRect().top < window.innerHeight
    const target = showNext ? next : notice
    target.scrollIntoView({ block: 'nearest' })
  }, [children])
  return (
    <div ref={ref} className={'notice' + (good ? ' success' : '')} role="status">
      {children}
    </div>
  )
}

function Arrival({ heading }: { heading: RefObject<HTMLHeadingElement | null> }) {
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }, [heading])
  return null
}

export function Frame({ nav, stage, title, intro, tip, children }: Props) {
  const [iteration, setIteration] = useState(0)
  const [panel, setPanel] = useState<DialogName>('contents')
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const currentIndex = chapters.findIndex((c) => c.id === nav.id)
  const chapter = chapters[currentIndex] ?? chapters[0]
  const last = useRef({ time: 0, x: 0, y: 0 })
  const current = chapter.stages[stage - 1]
  const part = partOf(nav.id)
  function show(which: DialogName) {
    setPanel(which)
    dialog.current?.showModal()
  }
  function hide() {
    dialog.current?.close()
  }
  function guard(e: MouseEvent) {
    if (e.detail === 0 || !(e.target instanceof Element) || !e.target.closest('button,a,summary'))
      return
    const { time, x, y } = last.current
    if (e.timeStamp - time < 300 && Math.hypot(x - e.clientX, y - e.clientY) < 8 && time) {
      e.stopPropagation()
      e.preventDefault()
      return
    }
    last.current = { time: e.timeStamp, x: e.clientX, y: e.clientY }
  }
  return (
    <div className={'app ' + nav.id} onClickCapture={guard}>
      <header className="topbar">
        <div className="brand">
          <img width="38" height="38" src="/cat.svg" alt="" />
          Nyanbit
          <span className="part-title">
            第{part.number}部　{part.title}
          </span>
        </div>
        <div className="utilities">
          <button onClick={() => show('contents')}>
            <List aria-hidden size={20} />
            もくじ
          </button>
          <button onClick={() => show('help')}>
            <CircleHelp aria-hidden size={19} />
            使い方
          </button>
        </div>
      </header>
      {nav.mode !== 'local' && (
        <aside className="warning" role="status">
          {nav.mode === 'memory' ? (
            'この端末には保存できません。ページを閉じるか、読み込み直すと続きが消えます。'
          ) : (
            <>
              {nav.mode === 'invalid'
                ? '前の記録を読み取れません。'
                : '別のタブで記録が変わりました。'}
              今の続きはこの画面だけに残ります。
              <button className="text-btn" onClick={() => show('replace')}>
                保存する内容を選ぶ
              </button>
            </>
          )}
        </aside>
      )}
      <main className="workspace">
        <div className="story">
          <div className="kicker">
            <BookOpen aria-hidden size={18} />
            <span>第{currentIndex + 1}章</span>
            <i />
            {chapter.title}
          </div>
          <h1 ref={heading} tabIndex={-1}>
            {title}
          </h1>
          <div className="intro">{intro}</div>
          <Illustration chapter={nav.id} />
        </div>
        <div className="practice">
          <div className="notebook">
            <div className="binding" aria-hidden>
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <div
              className="stage"
              role="group"
              aria-label={'第' + (currentIndex + 1) + '章の' + stage + '番目、' + current}
            >
              <span>{current}</span>
              <div className="segments" aria-hidden>
                {chapter.stages.map((name, i) => (
                  <i key={name} className={i < stage ? 'filled' : ''} />
                ))}
              </div>
            </div>
            <div className="sheet" key={nav.step + ':' + iteration}>
              {children}
            </div>
          </div>
          <div className="subnav">
            {nav.back ? (
              <button className="back" onClick={nav.back}>
                <ArrowLeft aria-hidden size={17} />
                ひとつ戻る
              </button>
            ) : currentIndex > 0 ? (
              <Link
                className="back"
                to={lessonPath}
                params={{ chapter: chapters[currentIndex - 1]?.id ?? nav.id, scene: undefined }}
              >
                <ArrowLeft aria-hidden size={17} />
                前の章へ
              </Link>
            ) : null}
            {tip && <div className="tip">{tip}</div>}
          </div>
        </div>
      </main>
      <dialog ref={dialog} aria-labelledby="dialog-title">
        <div className="modal-head">
          <h2 id="dialog-title">
            {
              {
                contents: 'もくじ',
                help: 'Nyanbitの使い方',
                restart: 'この章をやり直す？',
                replace: 'この章の記録',
              }[panel]
            }
          </h2>
          <button className="close" aria-label="閉じる" onClick={hide}>
            <X aria-hidden size={21} />
          </button>
        </div>
        {panel === 'contents' && (
          <>
            <p>PCやAIが初めての方は、第1章の絵を押すところから始めてみましょう。</p>
            {parts.map((unit) => (
              <div className="part-links" key={unit.number}>
                <h3>
                  第{unit.number}部　{unit.title}
                </h3>
                <nav className="chapters">
                  {chapters.map(
                    (item, index) =>
                      item.part === unit.number && (
                        <Link
                          key={item.id}
                          to={lessonPath}
                          params={{ chapter: item.id, scene: undefined }}
                          aria-current={item === chapter ? 'page' : undefined}
                          onClick={hide}
                        >
                          <span className="chapter-no">{index + 1}</span>
                          <span>
                            <b>{item.title}</b>
                            {item === chapter && <em>今ここ</em>}
                            <small>{item.goal}</small>
                          </span>
                          <ChevronRight aria-hidden size={18} />
                        </Link>
                      ),
                  )}
                </nav>
              </div>
            ))}
            <button className="text-btn" onClick={() => setPanel('restart')}>
              <RotateCcw size={16} aria-hidden />
              今の章を最初から
            </button>
          </>
        )}
        {panel === 'help' && (
          <div className="stack">
            <h3>押すには</h3>
            <p>
              マウスの矢印をボタンの上に重ねて、左側を一度押します。スマホなら指で一度触れます。
            </p>
            <h3>下の続きを見るには</h3>
            <p>マウスの真ん中の輪を手前に回します。スマホでは、画面に指を置いて上に動かします。</p>
            <h3>迷ったときは</h3>
            <p>
              「ひとつ戻る」で前の場面に戻れます。「もくじ」では好きな章を開いたり、今の章をやり直したりできます。
            </p>
            <h3>休むには</h3>
            <p>
              {nav.mode === 'local'
                ? '同じ端末の同じブラウザで開くと、今の場面から再開できます。場面の途中で閉じたら、その操作はもう一度試してください。'
                : '今は保存できません。このページを開いたままにしてください。'}
              書いた相談文は章を離れたり、読み込み直したりすると消えます。
            </p>
            <button className="secondary" onClick={hide}>
              <Check aria-hidden size={18} />
              学習に戻る
            </button>
          </div>
        )}
        {panel === 'restart' && (
          <div className="stack">
            <p>
              このブラウザにある「{chapter.title}
              」の続きと選択を消して、初めに戻ります。ほかの章やPCのファイルはそのままです。
            </p>
            <button
              className="primary"
              onClick={() => {
                hide()
                nav.restart()
                setIteration((n) => n + 1)
              }}
            >
              <RotateCcw aria-hidden size={18} />第{currentIndex + 1}章をやり直す
            </button>
            <button className="secondary" onClick={hide}>
              今のまま続ける
            </button>
          </div>
        )}
        {panel === 'replace' && (
          <div className="stack">
            <p>「今の続きで上書き」を押すと、前の記録がこの画面の内容に置き換わります。</p>
            <button
              className="secondary"
              onClick={() => {
                hide()
                nav.saveHere()
              }}
            >
              今の続きで上書き
            </button>
            {nav.mode === 'conflict' && (
              <button className="secondary" onClick={() => location.replace('/learn/' + nav.id)}>
                <House aria-hidden size={18} />
                今の続きは捨てて保存済みの場所へ
              </button>
            )}
            <button className="text-btn" onClick={hide}>
              上書きせずに閉じる
            </button>
          </div>
        )}
      </dialog>
      <Arrival key={nav.id + ':' + nav.step + ':' + iteration} heading={heading} />
    </div>
  )
}
