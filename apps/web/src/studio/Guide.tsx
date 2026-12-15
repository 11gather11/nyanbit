import { ArrowRight, Check, MailOpen } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'

import { Link } from '../components/Link'
import { mapPath } from '../lesson/activities'
import type { Locale } from '../lesson/types'
import { NotebookLink } from '../notebook/session'
import { stations, studioName, studioPath } from './catalog'
import { useStudioProgress } from './progress'
import { useProject } from './project'
import { Shop } from './Shop'
import { Trial } from './Trial'

type Props = { readonly locale: Locale }

export function StudioLink({ locale }: Props) {
  const ja = locale === 'ja'
  const { next, count } = useStudioProgress()
  const { current } = useProject()
  const target = current ? (current.review ? 'deliver' : 'make') : count ? next?.id : undefined
  const label = current
    ? ja
      ? '自分のカードに戻る'
      : 'Back to my card'
    : count && next
      ? ja
        ? `工房のつづき　${next.title[locale]}`
        : `Continue · ${next.title[locale]}`
      : ja
        ? 'まちのアプリ工房へ'
        : 'Go to the app studio'
  return (
    <Link className="nb-link" href={studioPath(locale, target)}>
      {label} <span aria-hidden="true">→</span>
    </Link>
  )
}

export function StudioBanner({ locale }: Props) {
  const ja = locale === 'ja'
  const id = useId()
  return (
    <section className="st-banner" aria-labelledby={id}>
      <Shop />
      <div>
        <p className="nb-overline">
          <span className="nb-spark" aria-hidden="true" />
          {studioName[locale]}
        </p>
        <h2 id={id}>{ja ? '次は、誰の何を楽にする？' : 'What could you make easier?'}</h2>
        <p>
          {ja
            ? '「日曜も選んだのに、土曜しか出ないよ」。猫たちの相談を解きながら、AIの案を試して、自分の用事に使えるアプリを作ろう。'
            : '“I ticked both days. Where did Sunday go?” Help the cats, test an AI suggestion and build an app to use with someone.'}
        </p>
        <div className="st-row">
          <StudioLink locale={locale} />
          <Link className="nb-plain" href={studioPath(locale, 'make')}>
            {ja ? '作品から始める' : 'Start with a project'}
          </Link>
        </div>
      </div>
    </section>
  )
}

export function Guide({ locale }: Props) {
  const ja = locale === 'ja'
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (!location.hash) title.current?.focus({ preventScroll: true })
  }, [locale])
  const { done, count, next } = useStudioProgress()
  const { current, trial } = useProject()
  return (
    <main className="st-page st-guide">
      <section className="st-welcome">
        <div>
          <p className="nb-overline">
            <MailOpen size={18} aria-hidden="true" />
            {ja ? '猫のまちから届いた相談' : 'Letters from the neighborhood'}
          </p>
          <h1 ref={title} tabIndex={-1}>
            {studioName[locale]}
          </h1>
          <p>
            {ja
              ? '小さな不具合を自分の手で直そう。最後は、行ける日や買うものを聞ける「おたずねカード」を作って、使って、直します。'
              : 'Fix small bugs around town. Then build a choice card for plans or shopping, try it out and improve it.'}
          </p>
          {current && <StudioLink locale={locale} />}
          {!current && next && (
            <Link className="btn primary" href={studioPath(locale, next.id)}>
              {count
                ? ja
                  ? `つづき　${next.title[locale]}`
                  : `Continue · ${next.title[locale]}`
                : ja
                  ? '最初の相談を開く'
                  : 'Open the first letter'}
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
          )}
          {!next && (
            <p className="st-next">
              {ja
                ? '猫たちの相談を全部試したよ。次は、身近な人の用事を一つ持ち込もう。'
                : 'You tried all the cases in town. Now bring in a problem from your own life.'}
            </p>
          )}
          {(trial.started || !next) && (
            <p>
              <Link className="text-link" href="#my-task">
                {trial.started
                  ? ja
                    ? '実験シートのつづき'
                    : 'Continue my worksheet'
                  : ja
                    ? '自分の用事で試す'
                    : 'Try a task of my own'}{' '}
                ↓
              </Link>
            </p>
          )}
        </div>
        <Shop />
      </section>
      <div className="st-directory">
        <div className="st-directory-head">
          <h2>{ja ? 'どこからでも始められます' : 'Jump in anywhere'}</h2>
          <span>
            {ja ? `確かめた ${count} / ${stations.length}` : `Tested ${count} / ${stations.length}`}
          </span>
        </div>
        <ol className="st-index">
          {stations.map((s, i) => (
            <li key={s.id}>
              <Link
                href={studioPath(locale, s.id)}
                className={
                  done(s.id) ? 'st-ticket tried' : s === next ? 'st-ticket current' : 'st-ticket'
                }
              >
                <span className="st-number">
                  {done(s.id) ? (
                    <>
                      <Check aria-hidden="true" size={22} />
                      <span className="sr-only">{ja ? '確認済み' : 'Tested'}</span>
                    </>
                  ) : (
                    String(i + 1).padStart(2, '0')
                  )}
                </span>
                <span>
                  <small>{s.topic[locale]}</small>
                  <b>{s.title[locale]}</b>
                </span>
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            </li>
          ))}
        </ol>
        <p className="st-caption">
          {ja
            ? '確かめ終えた工程に印がつきます。このブラウザに残すのはその印だけ。カードを明日も使うときはファイルに保存しよう。'
            : 'Finished stations get a check. Only those checks are saved as studio progress in this browser. Download your card to keep working tomorrow.'}
        </p>
      </div>
      <Trial locale={locale} />
      <section className="st-prep">
        <h2>{ja ? 'もう少し小さな練習から' : 'Start a little smaller'}</h2>
        <p>
          {ja
            ? '持ち物や水やりを覚えるメモを作れます。コードを一行ずつ試したい人には、猫と暮らすコースもあります。'
            : 'Make a packing list or a plant care checklist. For more coding practice, try the cat course.'}
        </p>
        <div className="st-row">
          <NotebookLink locale={locale} className="nb-link" />
          <Link className="nb-link" href={mapPath(locale)}>
            {ja ? '猫と暮らす20課題へ' : '20 cat activities'} →
          </Link>
        </div>
      </section>
    </main>
  )
}
