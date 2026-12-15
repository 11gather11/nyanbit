import {
  ArrowRight,
  RadioTower,
  Smartphone,
  Wifi,
  BookOpen,
  Check,
  CircleHelp,
  Minus,
  WifiOff,
} from 'lucide-react'

import type { Locale } from '../lesson/types'
import { display, type Display, type Trials } from './record'
import { say, type Visual } from './story'
import type { TestPicture } from './testing'

function labelFor(shown: Display, locale: Locale) {
  const t = say(locale)
  switch (shown) {
    case 'unopened':
      return '？'
    case 'done':
      return t('あげた', 'Fed')
    case 'noRecord':
      return t('記録なし', 'No note')
    case 'notYet':
      return t('まだ', 'Not yet')
    case 'unknown':
      return t('確認できない', 'Can’t check')
  }
}

function Mark({ shown }: { readonly shown: Display }) {
  switch (shown) {
    case 'done':
      return <Check strokeWidth={3.6} aria-hidden="true" />
    case 'unopened':
      return <CircleHelp strokeWidth={2.4} aria-hidden="true" />
    case 'notYet':
    case 'noRecord':
      return <Minus strokeWidth={3.2} aria-hidden="true" />
    case 'unknown':
      return <WifiOff strokeWidth={2.5} aria-hidden="true" />
  }
}

function Device({
  locale,
  who,
  shown,
  offline = false,
}: {
  readonly locale: Locale
  readonly who: string
  readonly shown: Display
  readonly offline?: boolean
}) {
  return (
    <div className={`fj-mobile fj-display-${shown}`}>
      <span className="fj-speaker" />
      {offline && <WifiOff className="fj-no-wifi" aria-hidden="true" />}
      <span className="fj-who">{who}</span>
      <span className="fj-symbol">
        <Mark shown={shown} />
      </span>
      <strong>{labelFor(shown, locale)}</strong>
    </div>
  )
}

function Packet() {
  return (
    <svg viewBox="-16 -16 32 32" className="fj-packet" aria-hidden="true">
      <circle r="14" fill="#13806a" stroke="white" strokeWidth="2" />
      <path
        d="M-6 0l4 4 8 -9"
        fill="none"
        stroke="white"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Phones({
  picture,
  locale,
}: {
  readonly picture: Extract<Visual, { kind: 'phones' }>
  readonly locale: Locale
}) {
  const { desk, view } = picture
  const together = view === 'server' || view === 'send' || view === 'fetch'
  const t = say(locale)
  const mine = desk.mine ? 'done' : 'noRecord'
  return (
    <div className={`fj-network fj-n-${view}${together ? ' fj-together' : ''}`}>
      {together && (
        <>
          <svg
            className="fj-roads"
            viewBox="0 0 360 238"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M79 145V78Q79 44 120 44H240Q281 44 281 78V145"
              stroke="#8f8765"
              strokeWidth="3.5"
              strokeDasharray="3 8"
              strokeLinecap="round"
              fill="none"
            />
            {desk.shared && (
              <path d="M79 145V78Q79 44 120 44H173" stroke="#258464" strokeWidth="4" fill="none" />
            )}
            {view === 'fetch' && (
              <path
                d="M173 44H240Q281 44 281 78V145"
                stroke="#258464"
                strokeWidth="4"
                fill="none"
              />
            )}
          </svg>
          <div className="fj-hub">
            <BookOpen aria-hidden="true" strokeWidth={2.3} />
            <span>{t('サーバー', 'Server')}</span>
            <span className={desk.shared ? 'fj-tick' : 'fj-ring'}>
              {desk.shared ? (
                <Check aria-label={t('印あり', 'Mark saved')} strokeWidth={3.3} />
              ) : null}
            </span>
          </div>
        </>
      )}
      <Device who={t('あなた', 'You')} shown={mine} locale={locale} />
      <Device
        who={t('ユイさん', 'Yui')}
        shown={display(desk.reading, 'cautious')}
        locale={locale}
      />
      {(view === 'send' || view === 'fetch') && <Packet />}
    </div>
  )
}

export function LocalPhone({ locale }: { readonly locale: Locale }) {
  return (
    <div className="fj-network fj-single">
      <Device who={say(locale)('あなた', 'You')} shown="done" locale={locale} />
    </div>
  )
}

export function TestingPicture({
  picture,
  locale,
}: {
  readonly picture: TestPicture
  readonly locale: Locale
}) {
  const t = say(locale)
  if (picture.kind === 'lost') {
    return (
      <div className="fj-network fj-single fj-cut">
        <Device
          locale={locale}
          who={t('ユイさん', 'Yui')}
          shown={display(picture.desk.reading, 'cautious')}
          offline
        />
      </div>
    )
  }
  const program = picture.kind === 'program'
  const plan = picture.kind === 'testPlan'
  const trials: Trials = 'trials' in picture ? picture.trials : {}
  return (
    <div className={`fj-compare${program ? ' fj-program' : ''}`}>
      <div className="fj-origin">
        {program ? (
          <>
            <BookOpen aria-hidden="true" />
            {t('手順', 'Rule')}
          </>
        ) : (
          <>
            <BookOpen aria-hidden="true" />
            {t('サーバー', 'Server')}
            <span className="fj-marked">
              <Check aria-hidden="true" strokeWidth={3.3} />
              {t('あげた', 'Fed')}
            </span>
          </>
        )}
      </div>
      <div className="fj-cases">
        {(['online', 'offline'] as const).map((signal) => {
          const on = signal === 'online'
          const Symbol = on ? Wifi : WifiOff
          const tried = picture.kind === 'trial' && picture.last === signal
          const output = trials[signal]
          return (
            <div key={signal} className={`fj-case${tried ? ' fj-now' : ''}`}>
              <div>
                <Symbol aria-hidden="true" />
                {program
                  ? on
                    ? t('読めたら', 'If loaded')
                    : t('読めなければ', 'If not')
                  : on
                    ? t('電波あり', 'Signal')
                    : t('電波なし', 'No signal')}
              </div>
              <ArrowRight aria-hidden="true" />
              <strong className={`fj-answer fj-a-${output ?? 'none'}`}>
                {output ? (
                  <>
                    <Mark shown={output} />
                    {labelFor(output, locale)}
                  </>
                ) : plan ? (
                  '？'
                ) : (
                  t('試す前', 'Not tried')
                )}
              </strong>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function Internet({ locale }: { readonly locale: Locale }) {
  const t = say(locale)
  const steps = [
    { Icon: Smartphone, label: t('スマホ', 'Phone') },
    { Icon: RadioTower, label: t('アンテナ', 'Cell tower') },
    { Icon: BookOpen, label: t('サーバー', 'Server') },
  ]
  return (
    <div className="fj-relay">
      <strong>{t('スマホの電波を使う例', 'One possible route by mobile data')}</strong>
      <ol>
        {steps.map(({ Icon, label }, i) => (
          <li key={label}>
            <Icon aria-hidden="true" strokeWidth={1.75} />
            {label}
            {i < steps.length - 1 && <ArrowRight aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <span>{t('途中の機械が、印をリレー', 'Other devices pass the mark along')}</span>
      <Packet />
    </div>
  )
}
