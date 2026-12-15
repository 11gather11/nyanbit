import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  RefreshCw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useRef, useState, type MouseEvent, type PointerEvent } from 'react'

import { Link } from '../components/Link'
import type { Locale } from '../lesson/types'
import { useFocusAfterUpdate } from '../lib/useFocusAfterUpdate'
import { OrdersPicture } from './Bakery'
import { Breakfast, Paw } from './Cafe'
import { Coworker, Helper, Tunnel } from './Friends'
import { narration } from './narration'
import { Internet, LocalPhone, Phones, TestingPicture } from './Phones'
import { useStoryAudio } from './sound'
import { say, show, start, type Frame, type Step, type Visual } from './story'
import { Contents, Note } from './StoryTools'

function Picture({ picture, locale }: { readonly picture: Visual; readonly locale: Locale }) {
  switch (picture.kind) {
    case 'orders':
      return <OrdersPicture picture={picture} locale={locale} />
    case 'note':
      return <Note question={picture.question} locale={locale} />
    case 'bowl':
    case 'fed':
      return <Breakfast eaten={picture.kind === 'fed'} />
    case 'person':
    case 'smile':
      return <Coworker smile={picture.kind === 'smile'} />
    case 'train':
      return <Tunnel />
    case 'testPlan':
    case 'trial':
    case 'lost':
    case 'program':
      return <TestingPicture picture={picture} locale={locale} />
    case 'robot':
      return <Helper />
    case 'internet':
      return <Internet locale={locale} />
    case 'local':
      return <LocalPhone locale={locale} />
    case 'phones':
      return <Phones picture={picture} locale={locale} />
  }
}

function heading(step: Step, frame: Frame, locale: Locale) {
  const t = say(locale)
  switch (frame.speaker) {
    case 'yui':
      return step.at === 'order'
        ? t('お店のユイさん', 'Yui · at the café')
        : t('次の当番・ユイさん', 'Yui · next shift')
    case 'ai':
      return t('AIの返事（見本）', 'Example AI reply')
    case 'practice':
      return t('AIの練習・外には送りません', 'AI practice · Nothing is sent')
    default:
      if (step.at === 'experiment') return t('電波のない時', 'When the signal drops')
      if (step.at === 'order') return t('パンの注文', 'Bread orders')
      if (step.at === 'recap') return t('これもエンジニアの仕事', 'Engineering you tried today')
      if (step.at === 'finish' || step.at === 'card')
        return t('AIへの聞き方の例', 'Example questions for AI')
      return t('ねこカフェの朝', 'Morning at the cat café')
  }
}

const doubleTapMs = 300
const tapRadiusPx = 12

function useSingleActivation() {
  const touch = useRef(false)
  const last = useRef<{ x: number; y: number; time: number } | undefined>(undefined)
  return {
    onPointerDownCapture(event: PointerEvent) {
      touch.current = event.pointerType === 'touch'
    },
    onClickCapture(event: MouseEvent) {
      if (!event.detail || !(event.target instanceof Element) || !event.target.closest('button'))
        return
      const { clientX: x, clientY: y, timeStamp: time } = event
      const prior = last.current
      const repeated = touch.current
        ? prior &&
          time - prior.time < doubleTapMs &&
          Math.hypot(x - prior.x, y - prior.y) <= tapRadiusPx
        : event.detail > 1
      if (repeated) {
        event.preventDefault()
        event.stopPropagation()
      } else last.current = touch.current ? { x, y, time } : undefined
      touch.current = false
    },
  }
}

export function FirstJob({
  locale,
  offline = false,
}: {
  readonly locale: Locale
  readonly offline?: boolean
}) {
  const t = say(locale)
  const [path, setPath] = useState<readonly Step[]>([start])
  const [replay, setReplay] = useState(0)
  const current = path.at(-1) ?? start
  const frame = show(current, locale)
  const { sound, toggle, play, quiet } = useStoryAudio(locale)
  const title = useRef<HTMLHeadingElement>(null)
  const initial = current.at === 'bowl'
  const afterUpdate = useFocusAfterUpdate()
  const singleActivation = useSingleActivation()
  function visit(next: Step, direction: 'next' | 'back' | 'chapter' = 'next') {
    const page = show(next, locale)
    play(
      narration(page, locale),
      direction === 'back'
        ? 'step'
        : next.at === 'fed'
          ? 'meow'
          : next.at === 'seen'
            ? 'correct'
            : 'step',
    )
    afterUpdate(() => {
      title.current?.focus({ preventScroll: true })
      if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' })
    })
    if (direction === 'back') setPath(path.slice(0, -1))
    else if (direction === 'chapter' || next.at === 'bowl') setPath([next])
    else setPath([...path, next])
  }
  function again() {
    play(narration(frame, locale), current.at === 'fed' ? 'meow' : 'step')
    setReplay(replay + 1)
  }
  const Stage = initial ? 'span' : 'div'
  const scene = (
    <Stage key={`${path.length}:${replay}:${frame.title}`} className="fj-stage">
      <Picture picture={frame.picture} locale={locale} />
    </Stage>
  )
  const line = (
    <span className="fj-line" id="fj-caption">
      {frame.line}
    </span>
  )
  const first = frame.actions[0]
  return (
    <main className="fj fj-app" lang={locale}>
      <div className="fj-shell" {...singleActivation}>
        <div className="fj-toolbar">
          {path.length > 1 ? (
            <button
              type="button"
              className="fj-flat"
              onClick={() => visit(path.at(-2) ?? start, 'back')}
            >
              <ArrowLeft aria-hidden="true" />
              {t('もどる', 'Back')}
            </button>
          ) : (
            <span className="fj-brand" data-compact={initial && sound !== 'silent'}>
              <Paw />
              Nyanbit
            </span>
          )}
          <div className="fj-tools">
            {(!initial || sound !== 'silent') && (
              <button className="fj-flat" type="button" onClick={again}>
                <RefreshCw aria-hidden="true" />
                {t('もう一度', 'Replay')}
              </button>
            )}
            <button
              type="button"
              className="fj-pill"
              data-playing={sound === 'voice' || sound === 'chime'}
              onClick={() => toggle(narration(frame, locale))}
            >
              {sound === 'silent' || sound === 'unavailable' ? (
                <VolumeX size={19} aria-hidden="true" />
              ) : (
                <Volume2 size={19} aria-hidden="true" />
              )}
              {sound === 'silent'
                ? t('声で聞く', 'Sound off')
                : sound === 'unavailable'
                  ? t('音が出ません', 'No audio')
                  : sound === 'chime'
                    ? t('効果音のみ', 'Chimes')
                    : t('音を切る', 'Sound on')}
            </button>
          </div>
        </div>
        <div className="fj-heading">
          <p
            id="fj-by"
            className={`fj-chapter${frame.speaker === 'ai' || frame.speaker === 'practice' ? ' fj-ai' : ''}`}
          >
            {frame.speaker === 'ai' || frame.speaker === 'practice' ? (
              <Sparkles size={16} aria-hidden="true" />
            ) : frame.speaker === 'yui' ? (
              <MessageCircle size={17} aria-hidden="true" />
            ) : null}
            {heading(current, frame, locale)}
          </p>
          <h1
            className="fj-title"
            key={path.length}
            ref={title}
            tabIndex={-1}
            aria-describedby="fj-by fj-caption"
          >
            {frame.title}
          </h1>
        </div>
        <div className="fj-body">
          {initial ? (
            <button
              type="button"
              className="fj-first"
              aria-label={first.text}
              onClick={() => visit(first.to)}
            >
              {scene}
              {line}
              <span className="fj-hit fj-primary">
                <Paw />
                {first.text}
              </span>
            </button>
          ) : (
            <>
              {scene}
              {line}
              <div className="fj-actions">
                {frame.actions.map((action, i) => (
                  <button
                    key={action.text}
                    type="button"
                    className={`fj-hit${frame.actions.length === 1 ? ' fj-primary' : i === 2 ? ' fj-low' : ''}`}
                    onClick={() => visit(action.to)}
                  >
                    {action.text}
                    {frame.actions.length === 1 && <ArrowRight aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="fj-bottom">
          <Contents locale={locale} pause={quiet} open={(next) => visit(next, 'chapter')} />
          {!offline && (
            <Link className="fj-flat" href={locale === 'ja' ? '/#make' : '/en/#make'}>
              {t('ほかの教材', 'More activities')}
            </Link>
          )}
        </div>
      </div>
    </main>
  )
}
