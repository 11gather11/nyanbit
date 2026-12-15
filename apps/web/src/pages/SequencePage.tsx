import { useEffect, useReducer, useRef, useState } from 'react'

import { AiSheet, useAiSheet } from '../components/AiSheet'
import { Cat, CatFace } from '../components/Cat'
import { Celebration, type Clear } from '../components/Celebration'
import { CatNick } from '../components/Companion'
import { homePath, Link } from '../components/Link'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import { mapPath } from '../lesson/activities'
import type { AiContext } from '../lesson/ai'
import { findSequence, lessonMarkdownPath, lessonPath } from '../lesson/catalog'
import { sequenceMarkdown, sequenceOrders } from '../lesson/markdown'
import { markCleared } from '../lesson/saved'
import {
  initialSequence,
  reduceSequence,
  sequenceActions,
  viewSequence,
  type SequenceAction,
  type SequenceGuide,
  type SequenceState,
  type SequenceView,
} from '../lesson/sequence'
import { playCue, useSettings, type Cue } from '../settings'

export function SequencePage({ guide }: { readonly guide: SequenceGuide }) {
  const t = ui[guide.locale]
  const [state, dispatch] = useReducer(reduceSequence, initialSequence)
  const view = viewSequence(state)
  const [settings, updateSettings] = useSettings()
  const [clear, setClear] = useState<Clear>()
  const ai = useAiSheet()
  const other = findSequence(t.otherLanguage.locale)
  const stage = guide.stages[view.outcome]
  const label = (action: SequenceAction) => guide.actions[action].label
  const orderText = state.order.map(label).join(' → ')

  // Each step's effect shows in the picture, which a phone may have scrolled past to reach the button.
  const sceneRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (state.ran > 0) sceneRef.current?.scrollIntoView({ block: 'nearest' })
  }, [state.ran])

  const cue = (name: Cue) => {
    if (settings.sound) playCue(name, settings.sfxVolume)
  }

  const runStep = () => {
    const outcome = viewSequence(reduceSequence(state, { type: 'step' })).outcome
    if (outcome === 'match') {
      setClear({ first: markCleared('sequence') })
      cue('correct')
    } else {
      cue(outcome === 'mismatch' ? 'hint' : 'step')
    }
    dispatch({ type: 'step' })
  }

  const context: AiContext = {
    locale: guide.locale,
    activity: 'sequence',
    title: guide.title,
    path: lessonPath(guide),
    markdownPath: lessonMarkdownPath(guide),
    goal: guide.goal,
    now: `${guide.listLegend}: ${orderText}`,
    observed:
      view.trace.length === 0
        ? undefined
        : [
            ...view.trace.map(
              (step) => `${label(step.action)}: ${guide.actions[step.action].result(step.after)}`,
            ),
            ...(view.outcome === 'mismatch' || view.outcome === 'match' ? [stage.title] : []),
          ].join(' / '),
    known: guide.known,
    unknown: guide.unknown,
    material: (answers) => sequenceMarkdown(guide, answers),
  }

  return (
    <div className="first-page seq-page">
      <header className="lesson-bar">
        <Link className="brand" href={homePath(guide.locale)}>
          <CatFace className="brand-mark" />
          Nyanbit
        </Link>
        <ThemeToggle
          theme={settings.theme}
          choose={(theme) => updateSettings({ theme })}
          labels={t.theme}
        />
        <div className="bar-actions">
          {other && (
            <Link className="chip" href={lessonPath(other)} lang={other.locale}>
              {t.otherLanguage.label}
            </Link>
          )}
          <Link className="chip" href={mapPath(guide.locale)}>
            {t.mapLink}
          </Link>
          <button type="button" className="chip" onClick={() => ai.open()}>
            {t.learnWithAi}
          </button>
          <Settings t={t} locale={guide.locale} settings={settings} update={updateSettings} />
        </div>
      </header>

      <main className="first seq">
        <div className="first-intro">
          <p className="eyebrow">{guide.title}</p>
          <div aria-live="polite">
            <h1 className="first-title">{stage.title}</h1>
            <p>{view.outcome === 'ready' ? guide.intro : stage.say}</p>
          </div>
        </div>

        <section className="first-play seq-play" aria-label={guide.title}>
          <div className="seq-view" ref={sceneRef}>
            <SequenceScene guide={guide} view={view} ran={state.ran} />
            <div className="feedback-slot">
              {view.outcome === 'mismatch' && (
                <div className="feedback hint">
                  <p>{guide.hint}</p>
                </div>
              )}
              {view.outcome === 'match' && clear && (
                <Celebration
                  activity="sequence"
                  locale={guide.locale}
                  clear={clear}
                  reveal={false}
                />
              )}
            </div>
          </div>
          <SequenceSteps
            guide={guide}
            state={state}
            view={view}
            move={(index, by) => dispatch({ type: 'move', index, by })}
          />
          <p className="sr-only" aria-live="polite">
            {orderText}
          </p>
          <button type="button" className="btn primary big seq-run" onClick={runStep}>
            {view.next ? guide.run(state.ran + 1, label(view.next)) : guide.again}
          </button>
        </section>
      </main>

      <section className="project" id="project" aria-labelledby="project-title">
        <h2 id="project-title">{guide.project.title}</h2>
        <p>{guide.project.intro}</p>
        <ol>
          {guide.project.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <button type="button" className="btn ghost" onClick={() => ai.open(guide.project.id)}>
          {guide.project.label}
        </button>
      </section>

      <SequenceText guide={guide} />
      <AiSheet control={ai} context={context} asks={[...guide.asks, guide.project]} />
    </div>
  )
}

function SequenceScene({
  guide,
  view,
  ran,
}: {
  readonly guide: SequenceGuide
  readonly view: SequenceView
  readonly ran: number
}) {
  const { scene } = view
  const mood = view.outcome === 'mismatch' ? 'hmm' : view.outcome === 'match' ? 'happy' : 'open'
  return (
    <div className="seq-scene">
      <figure className="seq-panel">
        <div className="pixel-scene seq-live">
          <Cat
            label={guide.scene.live(scene.tagged)}
            mood={mood}
            name={scene.tagged ? guide.catName : undefined}
            pulseKey={`live:${ran}`}
          />
          <CatNick locale={guide.locale} />
        </div>
        <figcaption>{guide.live}</figcaption>
      </figure>
      <figure className="seq-panel">
        <div className={`photo-frame${scene.photo ? ' taken' : ''}`}>
          {scene.photo ? (
            <div className="pixel-scene photo-shot" key={String(scene.photo.tagged)}>
              <Cat
                label={guide.scene.photo(scene.photo)}
                mood="happy"
                name={scene.photo.tagged ? guide.catName : undefined}
              />
            </div>
          ) : (
            <p className="photo-empty" role="img" aria-label={guide.scene.photo(undefined)}>
              {guide.scene.noPhoto}
            </p>
          )}
        </div>
        <figcaption>{guide.photo}</figcaption>
      </figure>
    </div>
  )
}

function SequenceSteps({
  guide,
  state,
  view,
  move,
}: {
  readonly guide: SequenceGuide
  readonly state: SequenceState
  readonly view: SequenceView
  readonly move: (index: number, by: -1 | 1) => void
}) {
  const last = state.order.length - 1
  return (
    <div className="seq-list">
      <h2 className="seq-legend" id="seq-steps-title">
        {guide.listLegend}
      </h2>
      <ol className="seq-steps" aria-labelledby="seq-steps-title">
        {state.order.map((action, i) => {
          const done = view.trace[i]
          const isNext = i === state.ran && view.next !== undefined
          const label = guide.actions[action].label
          return (
            <li key={action} className={done ? 'ran' : isNext ? 'next' : undefined}>
              <span className="seq-n" aria-hidden="true">
                {i + 1}
              </span>
              <span className="seq-text">
                <span className="seq-label">{label}</span>
                {done && (
                  <span className="seq-result">{guide.actions[action].result(done.after)}</span>
                )}
              </span>
              <span className="seq-state">
                {done ? guide.status.ran : isNext ? guide.status.next : ''}
              </span>
              <span className="seq-move">
                {/* aria-disabled rather than disabled, so focus stays on the item just moved. */}
                <button
                  type="button"
                  className="chip icon"
                  aria-label={guide.move.up(label)}
                  aria-disabled={i === 0}
                  onClick={() => i > 0 && move(i, -1)}
                >
                  <span aria-hidden="true">↑</span>
                </button>
                <button
                  type="button"
                  className="chip icon"
                  aria-label={guide.move.down(label)}
                  aria-disabled={i === last}
                  onClick={() => i < last && move(i, 1)}
                >
                  <span aria-hidden="true">↓</span>
                </button>
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

// The same lesson as text: the page without JS, and what the Markdown carries.
function SequenceText({ guide }: { readonly guide: SequenceGuide }) {
  const t = ui[guide.locale]
  const label = (action: SequenceAction) => guide.actions[action].label
  return (
    <article className="manuscript" id="manuscript" aria-labelledby="ms-title">
      <h2 id="ms-title">
        {t.manuscript}：{guide.title}
      </h2>
      <p className="ms-lead">
        {t.manuscriptLead} <a href={lessonMarkdownPath(guide)}>{t.openMarkdown}</a>
      </p>
      <dl className="ms-meta">
        <dt>{t.md.goal}</dt>
        <dd>{guide.goal}</dd>
        <dt>{t.md.known}</dt>
        <dd>{guide.known.join(' / ')}</dd>
        <dt>{t.md.unknown}</dt>
        <dd>{guide.unknown.join(' / ')}</dd>
      </dl>
      <h3>{t.md.steps}</h3>
      <p>{guide.intro}</p>
      <ul>
        {sequenceActions.map((action) => (
          <li key={action}>{label(action)}</li>
        ))}
      </ul>
      <h3>{guide.orders.title}</h3>
      <ol className="ms-steps">
        {sequenceOrders().map((order) => {
          const view = viewSequence({ order, ran: order.length })
          const stage = guide.stages[view.outcome]
          return (
            <li key={order.join()}>
              <h4>{guide.orders.label(order.map(label).join(' → '))}</h4>
              <ol>
                {view.trace.map((step) => (
                  <li key={step.action}>
                    {label(step.action)}: {guide.actions[step.action].result(step.after)}
                  </li>
                ))}
              </ol>
              <p>
                <strong>{stage.title}</strong> {stage.say}
              </p>
              {view.outcome === 'mismatch' && (
                <p>
                  {t.md.hint}: {guide.hint}
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </article>
  )
}
