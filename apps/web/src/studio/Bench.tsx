import { ArrowRight, Check, ChevronDown, Lightbulb } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { CatFace } from '../components/Cat'
import { Link } from '../components/Link'
import { Reveal } from '../components/Reveal'
import { activityPath, findActivity } from '../lesson/activities'
import type { Locale } from '../lesson/types'
import { AnotherTask } from './AnotherTask'
import { stations, studioName, studioPath, type Station } from './catalog'
import { onPaper } from './paper'
import { recordStation } from './progress'

export type Task = { readonly locale: Locale; readonly station: Station }

export function Desk({ locale, station, children }: Task & { readonly children: ReactNode }) {
  const ja = locale === 'ja'
  const index = stations.indexOf(station)
  const next = stations[index + 1]
  const previous = stations[index - 1]
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!location.hash) title.current?.focus({ preventScroll: true })
  }, [station])
  return (
    <main className="st-page st-desk">
      <nav className="st-crumb" aria-label={ja ? '工房の案内' : 'Studio navigation'}>
        <Link className="nb-link" href={studioPath(locale)}>
          ← {studioName[locale]}
        </Link>
        <span>
          {index + 1} / {stations.length}
        </span>
      </nav>
      <div className="st-ribbon" aria-hidden="true">
        {stations.map((s, i) => (
          <span key={s.id} className={i === index ? 'here' : ''} />
        ))}
      </div>
      <header className="st-brief">
        <p className="nb-overline">
          <span className="nb-spark" aria-hidden="true" />
          {station.topic[locale]}
        </p>
        <h1 tabIndex={-1} ref={title}>
          {station.title[locale]}
        </h1>
        <div className="st-request">
          <CatFace mood="open" />
          <p>{station.request[locale]}</p>
        </div>
      </header>
      <div className="st-work">
        <div className="st-board st-print-only">
          <h2>{ja ? '紙でも試せます' : 'Try it on paper'}</h2>
          <p>
            {ja
              ? '画面を動かすにはJavaScriptが必要です。手元の紙で次の順に試してみよう。'
              : 'The interactive version needs JavaScript. You can follow these steps on paper.'}
          </p>
          <Paper locale={locale} station={station} />
          <p>{station.takeaway[locale]}</p>
        </div>
        {children}
        <AnotherTask locale={locale} station={station} />
      </div>
      <div className="st-footnotes">
        {station.practice.length > 0 && (
          <details>
            <summary>{ja ? '猫ともう少し練習する' : 'Practice with a cat'}</summary>
            <p>
              {ja
                ? '別のタブで開きます。この画面に戻って続きを試せます。'
                : 'Opens in a new tab. Come back here to keep experimenting.'}
            </p>
            <div className="st-links">
              {station.practice.map((id) => {
                const activity = findActivity(id)
                return (
                  <a
                    className="text-link"
                    key={id}
                    href={activityPath(activity, locale)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {activity.name[locale]} ↗
                  </a>
                )
              })}
            </div>
          </details>
        )}
        <details>
          <summary>{ja ? 'この相談を文章で読む' : 'Read the problem and explanation'}</summary>
          <article>
            <h2>{ja ? '紙でも試せます' : 'Try it on paper'}</h2>
            <Paper locale={locale} station={station} />
            <p>{station.takeaway[locale]}</p>
            <h2>{ja ? '別の用事で試そう' : 'Try it elsewhere'}</h2>
            <p>{station.tryElsewhere[locale]}</p>
            <a
              className="text-link"
              href={studioPath(locale, station.id).slice(0, -1) + '.md'}
              target="_blank"
              rel="noreferrer"
            >
              {ja ? 'Markdownで開く' : 'Open Markdown'} ↗
            </a>
          </article>
        </details>
      </div>
      <nav className="st-skip" aria-label={ja ? '他の相談へ' : 'Other stations'}>
        <Link href={studioPath(locale, previous?.id)} className="nb-plain">
          ← {previous ? (ja ? '前へ' : 'Back') : ja ? '一覧' : 'All stations'}
        </Link>
        <Link href={studioPath(locale, next?.id)} className="nb-plain">
          {next ? (ja ? '先の相談を見てみる' : 'Look ahead') : ja ? '一覧に戻る' : 'All stations'} →
        </Link>
      </nav>
    </main>
  )
}

function Paper({ locale, station }: Task) {
  return (
    <ol className="st-directions">
      {onPaper[station.id][locale].map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  )
}

export function Finish({ locale, station, children }: Task & { readonly children?: ReactNode }) {
  const ja = locale === 'ja'
  const [saved, setSaved] = useState(true)
  useEffect(() => {
    setSaved(recordStation(station.id))
  }, [station.id])
  const next = stations[stations.indexOf(station) + 1]
  return (
    <Reveal className="st-finish">
      <div className="st-note" role="status">
        <h2>
          <Check size={21} aria-hidden="true" />
          {ja ? 'ここまで確かめた！' : 'You checked it!'}
        </h2>
        <p>{station.takeaway[locale]}</p>
        {!saved && (
          <p>
            {ja
              ? 'このブラウザでは、工房の記録は今の画面を閉じるまでです。'
              : 'This browser can only keep progress for this visit.'}
          </p>
        )}
      </div>
      {children}
      <Link href={studioPath(locale, next?.id)} className="btn primary">
        {next ? next.title[locale] : ja ? '工房の記録を見る' : 'See my studio progress'}
        <ArrowRight size={19} aria-hidden="true" />
      </Link>
      <details>
        <summary>{ja ? 'ほかの用事にも使える？' : 'Where else could I use this?'}</summary>
        <p>{station.tryElsewhere[locale]}</p>
      </details>
    </Reveal>
  )
}

export function Options<T extends string>({
  legend,
  values,
  selected,
  onSelect,
}: {
  readonly legend: ReactNode
  readonly values: readonly (readonly [T, ReactNode])[]
  readonly selected: T | undefined
  readonly onSelect: (value: T) => void
}) {
  const group = useId()
  return (
    <fieldset className="st-options">
      <legend>{legend}</legend>
      <div>
        {values.map(([id, label]) => (
          <label key={id}>
            <input
              type="radio"
              name={group}
              checked={id === selected}
              onChange={() => onSelect(id)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function Code({
  locale,
  children,
  label,
  notes,
}: {
  readonly locale: Locale
  readonly children: string
  readonly label?: string
  readonly notes?: ReactNode
}) {
  return (
    <details className="st-code">
      <summary>
        <span aria-hidden="true">{'</>'}</span>
        {label ?? (locale === 'ja' ? 'JavaScriptで見る' : 'See the JavaScript')}
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <pre>
        <code>{children}</code>
      </pre>
      {notes && <div>{notes}</div>}
    </details>
  )
}

export function Hint({
  locale,
  children,
}: {
  readonly locale: Locale
  readonly children: ReactNode
}) {
  return (
    <details className="st-hint">
      <summary>
        <Lightbulb size={17} aria-hidden="true" />
        {locale === 'ja' ? 'ヒント' : 'Hint'}
        <ChevronDown size={17} aria-hidden="true" />
      </summary>
      <div>{children}</div>
    </details>
  )
}

export type Result = {
  readonly trial: string
  readonly wanted: string
  readonly actual: string
  readonly match: boolean
  readonly detail?: ReactNode
}

export function Results({
  locale,
  rows,
  children,
}: {
  readonly locale: Locale
  readonly rows: readonly Result[]
  readonly children?: ReactNode
}) {
  const ja = locale === 'ja'
  const [last, ...past] = rows
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (last) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [last?.trial, last?.actual])
  if (!last) return null
  function row({ trial, actual, wanted, match, detail }: Result) {
    return (
      <div className={match ? 'st-result matched' : 'st-result'}>
        <p className="st-case">{trial}</p>
        <p>
          <strong>{ja ? '出た結果' : 'Result'}</strong> {actual}
        </p>
        {!match && (
          <p>
            <strong>{ja ? 'ほしい結果' : 'Wanted'}</strong> {wanted}
          </p>
        )}
        <p className="st-verdict">
          {match
            ? ja
              ? '依頼どおり'
              : 'Matches the request'
            : ja
              ? '依頼とちがう'
              : 'Different from the request'}
        </p>
        {detail}
      </div>
    )
  }
  return (
    <>
      <div ref={ref} role="status">
        {row(last)}
        {children && <div className="st-next">{children}</div>}
      </div>
      {past.length > 0 && (
        <details className="st-history">
          <summary>
            {ja ? '前の結果を比べる' : 'Compare earlier results'} ({past.length})
          </summary>
          {past.map((entry, i) => (
            <div key={i}>{row(entry)}</div>
          ))}
        </details>
      )}
    </>
  )
}

export function remember<T>(runs: readonly T[], run: T, equal: (left: T, right: T) => boolean) {
  return [run, ...runs.filter((r) => !equal(run, r))]
}
