import { BookOpen, Flower2, MoonStar, RotateCcw, Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { defaultLook, type Look } from '../companion/look'
import { Cat, CatFace } from '../components/Cat'
import type { Locale } from '../lesson/types'
import { useFocusAfterUpdate } from '../lib/useFocusAfterUpdate'
import { Garden } from './Garden'
import { change, visibleItems, type Notebook } from './model'
import { NotebookLink, useNotebook } from './session'
import { notebook, starters } from './starters'

const gray: Look = { ...defaultLook, coat: 'gray', pattern: 'tabby', wear: 'scarf' }
const cats = {
  ja: notebook('あそびノート', 'あそんだ', ['もち', 'きなこ']),
  en: notebook('Playtime', 'Played', ['Mochi', 'Kinako']),
}

type Round = {
  readonly subject: 'cats' | 'bag'
  readonly id: number
  readonly view: 'waiting' | 'all' | 'again'
}

export function FirstProject({ locale }: { readonly locale: Locale }) {
  const ja = locale === 'ja'
  const [round, setRound] = useState<Round>()
  const { current } = useNotebook()
  const compare = useRef<HTMLButtonElement>(null)
  const first = useRef<HTMLButtonElement>(null)
  const afterUpdate = useFocusAfterUpdate()
  const subject = round?.subject
  const bag = subject === 'bag'
  const list = bag ? starters[locale].bag : cats[locale]
  const name = list.items.find((item) => item.id === round?.id)?.name
  const revealed = round && round.view !== 'waiting'
  const all = round?.view === 'all'

  useEffect(() => {
    if (subject) {
      compare.current?.focus({ preventScroll: true })
      document
        .getElementById('intro-title')
        ?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  }, [subject])

  const reset = () => {
    setRound(undefined)
    afterUpdate(() => first.current?.focus())
  }

  return (
    <section id="make" className="nb-intro" aria-labelledby="intro-title">
      <div className="nb-invitation">
        <p className="nb-overline">
          <span className="nb-spark" aria-hidden="true" />
          {ja ? '自分の道具を作る' : 'Build a tool of your own'}
        </p>
        <h2 id="intro-title" aria-live="polite">
          {!round ? (
            ja ? (
              <>
                猫と遊んで、
                <br />
                <span className="hl">アプリ</span>を作ろう。
              </>
            ) : (
              <>
                Play with cats.
                <br />
                Build <span className="hl">an app.</span>
              </>
            )
          ) : revealed ? (
            ja ? (
              <>
                隠すと消す、
                <br />
                <span className="hl">ここがちがう。</span>
              </>
            ) : (
              <>
                Hidden or gone?
                <br />
                <span className="hl">Look inside.</span>
              </>
            )
          ) : ja ? (
            <>
              {name}、<br />
              どこにいった？
            </>
          ) : (
            <>
              Where did
              <br />
              {name} go?
            </>
          )}
        </h2>
        {!round ? (
          <p className="nb-lead">
            {ja ? (
              <>
                遊んだ猫を覚えておくには？
                <br />
                同じしくみで、明日使えるメモを作れます。
              </>
            ) : (
              'How can we remember who played? Try it here, then use the idea to build a checklist for tomorrow.'
            )}
          </p>
        ) : revealed ? (
          <p className="nb-lead">
            {ja ? (
              <>
                花のノートは「{list.stamp}
                」の印をつけて、隠しただけ。月のノートは記録ごと消しました。
              </>
            ) : (
              <>
                The flower book marked {name} as “{list.stamp}” and hid the entry. The moon book
                deleted it.
              </>
            )}
          </p>
        ) : (
          <p className="nb-lead">
            {bag ? (
              ja ? (
                'すいとうにチェックをつけたら、どちらのメモからも消えた。あとで見返せるのはどっち？'
              ) : (
                'You checked off the water bottle. It vanished from both lists. Which one remembers it?'
              )
            ) : ja ? (
              <>
                待っている猫は同じ。
                <br />
                遊んだ記録を見返せるのは、どっち？
              </>
            ) : (
              <>Both show the same waiting cat. Which book will remember playing with {name}?</>
            )}
          </p>
        )}
      </div>

      <div className="nb-window">
        <div className="nb-window-bar">
          {round && !bag ? (
            <span className="nb-played">
              <CatFace look={round.id === 1 ? defaultLook : gray} mood="happy" />
              {ja ? `${name}と遊んだ！` : `Played with ${name}!`}
              <span aria-hidden="true">♥</span>
            </span>
          ) : (
            <>
              <BookOpen size={19} aria-hidden="true" />
              {list.title}
            </>
          )}
          {round ? (
            <button className="nb-plain" type="button" onClick={reset}>
              <RotateCcw size={16} aria-hidden="true" />
              {ja ? 'もう一度' : 'Play again'}
            </button>
          ) : (
            <span className="nb-window-dots" aria-hidden="true" />
          )}
        </div>
        {!round ? (
          <div className="nb-yard">
            <Garden />
            <p className="nb-bubble">{ja ? 'どっちと遊ぶ？' : 'Who wants to play?'}</p>
            <div className="nb-pair">
              {list.items.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  ref={item.id === 1 ? first : null}
                  onClick={() => setRound({ subject: 'cats', id: item.id, view: 'waiting' })}
                >
                  <span aria-hidden="true">
                    <Cat
                      look={item.id === 1 ? defaultLook : gray}
                      label=""
                      name={item.name}
                      mood="open"
                    />
                  </span>
                  <span className="btn">
                    {ja ? `${item.name}と遊ぶ` : `Play with ${item.name}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="nb-compare">
            <p className="nb-view-label" role="status">
              {all
                ? ja
                  ? bag
                    ? '全部の持ちもの'
                    : 'みんな'
                  : bag
                    ? 'All items'
                    : 'All cats'
                : ja
                  ? bag
                    ? 'まだ入れていないもの'
                    : '待っている猫'
                  : bag
                    ? 'Left to pack'
                    : 'Waiting to play'}
            </p>
            <div className="nb-books">
              <SampleBook
                locale={locale}
                book={change(list, { type: 'toggle', id: round.id })}
                all={all}
                kind="flower"
                bag={bag}
              />
              <SampleBook
                locale={locale}
                book={change(list, { type: 'remove', id: round.id })}
                all={all}
                kind="moon"
                bag={bag}
              />
            </div>
            <div className="nb-sample-actions">
              <button
                className={revealed ? 'btn' : 'btn primary'}
                ref={compare}
                type="button"
                onClick={() => setRound({ ...round, view: all ? 'again' : 'all' })}
              >
                {all
                  ? ja
                    ? bag
                      ? '残りだけ見る'
                      : '待っている猫だけ見る'
                    : bag
                      ? 'Show unpacked'
                      : 'Show waiting'
                  : ja
                    ? bag
                      ? '全部を見る'
                      : 'みんなを見る'
                    : bag
                      ? 'Show all items'
                      : 'Show all cats'}
              </button>
              {revealed && <NotebookLink locale={locale} className="btn primary" />}
            </div>
          </div>
        )}
      </div>
      {!round && (
        <div className="nb-shortcuts">
          <NotebookLink locale={locale} className={current ? 'btn nb-mint' : 'nb-link'} />
          <button
            type="button"
            className="nb-plain"
            onClick={() => setRound({ subject: 'bag', id: 1, view: 'waiting' })}
          >
            <Search aria-hidden="true" size={17} />
            {ja ? '「チェックしたら消えた」を調べる' : 'Investigate a vanishing checkmark'}
          </button>
        </div>
      )}
    </section>
  )
}

function SampleBook({
  locale,
  book,
  kind,
  all,
  bag,
}: {
  readonly locale: Locale
  readonly book: Notebook
  readonly kind: 'flower' | 'moon'
  readonly all: boolean
  readonly bag: boolean
}) {
  const ja = locale === 'ja'
  const flower = kind === 'flower'
  const Icon = flower ? Flower2 : MoonStar
  return (
    <section className={`nb-sample nb-${kind}`}>
      <h2>
        <Icon size={18} aria-hidden="true" />
        {ja ? (flower ? '花のノート' : '月のノート') : flower ? 'Flower' : 'Moon'}
      </h2>
      <ul>
        {visibleItems(book, all).map((item) => (
          <li key={item.id}>
            {!bag && (
              <CatFace
                look={item.id === 1 ? defaultLook : gray}
                mood={item.marked ? 'happy' : 'open'}
              />
            )}
            {item.name}
            {item.marked && <b>✓ {book.stamp}</b>}
          </li>
        ))}
      </ul>
    </section>
  )
}
