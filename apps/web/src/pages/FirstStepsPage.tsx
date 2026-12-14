import { useReducer, useState } from 'react'

import { AiSheet, useAiSheet, type AiSheetControl } from '../components/AiSheet'
import { Cat, CatFace } from '../components/Cat'
import { Celebration, type Clear } from '../components/Celebration'
import { CatNick } from '../components/Companion'
import { Link } from '../components/Link'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import { activityPath, following, mapPath } from '../lesson/activities'
import type { AiContext } from '../lesson/ai'
import { findFirstSteps, findLesson, lessonMarkdownPath, lessonPath } from '../lesson/catalog'
import {
  firstReaction,
  initialFirstSteps,
  reactionMood,
  reactions,
  reduceFirstSteps,
  viewFirstSteps,
  type FirstSteps,
} from '../lesson/firstSteps'
import { firstStepsMarkdown } from '../lesson/markdown'
import { markCleared } from '../lesson/saved'
import { playCue, useSettings } from '../settings'

export function FirstStepsPage({ guide }: { readonly guide: FirstSteps }) {
  const t = ui[guide.locale]
  const [state, dispatch] = useReducer(reduceFirstSteps, initialFirstSteps)
  const { stage, pending, done } = viewFirstSteps(state)
  const [settings, updateSettings] = useSettings()
  const { last } = state
  const lastReaction = last && guide.reactions[last.reaction]
  const changedFrom =
    last?.before !== undefined && last.before !== last.reaction
      ? guide.reactions[last.before]
      : undefined
  const other = findFirstSteps(t.otherLanguage.locale)
  const next = following('first-steps')
  const shortcut = findLesson(guide.locale, 'variables')
  const stageText = guide.stages[stage]
  const [clear, setClear] = useState<Clear>()
  const ai = useAiSheet()

  const pet = () => {
    if (settings.sound) playCue('meow', settings.sfxVolume)
    // Cleared the moment a reaction the learner picked shows up, not just by choosing it.
    if (!state.changed && state.chosen !== firstReaction) {
      setClear({ first: markCleared('first-steps') })
      if (settings.sound) playCue('correct', settings.sfxVolume)
    }
    dispatch({ type: 'pet' })
  }

  const context: AiContext = {
    locale: guide.locale,
    activity: 'first-steps',
    title: guide.title,
    path: lessonPath(guide),
    markdownPath: lessonMarkdownPath(guide),
    goal: guide.goal,
    now: `${stageText.title}: ${stageText.say}`,
    observed:
      last && lastReaction
        ? [
            `${guide.trace.times(last.count)} → ${lastReaction.result}`,
            `${guide.trace.nextTime}: ${guide.reactions[state.chosen].label}`,
          ].join(' / ')
        : undefined,
    known: [],
    unknown: guide.unknown,
    material: () => firstStepsMarkdown(guide),
  }

  return (
    <div className="first-page">
      <header className="lesson-bar">
        <Link className="brand" href="/">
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

      <main className="first">
        <div className="first-intro">
          <p className="eyebrow">{guide.title}</p>
          <div aria-live="polite">
            <h1 className="first-title">{stageText.title}</h1>
            <p>{stageText.say}</p>
          </div>
          <ol className="first-checklist">
            {guide.checklist.map((item, i) => (
              <li key={item} className={done[i] ? 'done' : undefined}>
                <span className="sr-only">{done[i] ? '✓ ' : ''}</span>
                {item}
              </li>
            ))}
          </ol>
        </div>

        <section className="first-play" aria-label={guide.title}>
          <div
            className={`first-cat pixel-scene${lastReaction ? ` react-${last.reaction}` : ''}`}
            key={last?.count}
          >
            <Cat
              label={lastReaction ? guide.scene.after(lastReaction.result) : guide.scene.idle}
              mood={last ? reactionMood[last.reaction] : 'open'}
              name={undefined}
              pulseKey={String(last?.count ?? 0)}
            />
            <CatNick locale={guide.locale} />
            {lastReaction && <p className="bubble">{lastReaction.result}</p>}
          </div>

          <button type="button" className="btn primary big pet" onClick={pet}>
            {guide.pet}
          </button>

          {last && (
            <fieldset className="reaction-pick">
              <legend>{guide.chooseLegend}</legend>
              {reactions.map((id) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="reaction"
                    value={id}
                    checked={state.chosen === id}
                    onChange={() => dispatch({ type: 'choose', reaction: id })}
                  />
                  <span>{guide.reactions[id].label}</span>
                </label>
              ))}
              <p className="reaction-next">
                {guide.trace.nextTime}: <strong>{guide.reactions[state.chosen].label}</strong>
                {pending && <span className="badge">{guide.trace.notTried}</span>}
              </p>
            </fieldset>
          )}
          {clear && stage === 'changed' && (
            <Celebration
              activity="first-steps"
              locale={guide.locale}
              clear={clear}
              reveal={false}
            />
          )}
        </section>

        {last && lastReaction && (
          <section className="trace" aria-labelledby="trace-title">
            <h2 id="trace-title">{guide.trace.title}</h2>
            {/* Keyed by the pet, so the flow plays once per press and never on its own. */}
            <ol className="flow" key={last.count}>
              <li>
                <span className="trace-label">{guide.trace.input}</span>
                {guide.trace.times(last.count)}
              </li>
              <li className={changedFrom ? 'changed' : undefined}>
                <span className="trace-label">{guide.trace.rule}</span>
                {lastReaction.label}
                {changedFrom && (
                  <span className="flow-before">
                    {guide.trace.before}: <s>{changedFrom.label}</s>
                  </span>
                )}
              </li>
              <li className={changedFrom ? 'changed' : undefined}>
                <span className="trace-label">{guide.trace.result}</span>
                {lastReaction.result}
                {changedFrom && (
                  <span className="flow-before">
                    {guide.trace.before}: <s>{changedFrom.result}</s>
                  </span>
                )}
              </li>
            </ol>
          </section>
        )}

        <section
          className={`first-next${stage === 'changed' ? ' ready' : ''}`}
          aria-labelledby={clear && stage === 'changed' ? undefined : 'next-title'}
        >
          {clear && stage === 'changed' ? null : (
            <>
              <h2 id="next-title">{guide.next.title}</h2>
              <p>{guide.next.body}</p>
              {next && (
                <Link
                  className={`btn ${stage === 'changed' ? 'primary' : ''}`}
                  href={activityPath(next, guide.locale)}
                >
                  {guide.next.label} <span aria-hidden="true">→</span>
                </Link>
              )}
            </>
          )}
          {shortcut && (
            <p className="first-shortcut">
              {guide.shortcut.lead}{' '}
              <Link className="text-link" href={lessonPath(shortcut)}>
                {guide.shortcut.label}
              </Link>
            </p>
          )}
        </section>
      </main>

      <FirstStepsText guide={guide} ai={ai} />
      <AiSheet
        control={ai}
        context={context}
        asks={[{ id: 'explain', ...guide.ai }]}
        id="first-ai"
      />
    </div>
  )
}

// The same material as text: the page without JS, and what the Markdown carries.
function FirstStepsText({
  guide,
  ai,
}: {
  readonly guide: FirstSteps
  readonly ai: AiSheetControl
}) {
  const t = ui[guide.locale]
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
      </dl>
      <h3>{t.md.steps}</h3>
      <ol className="ms-steps">
        {(['start', 'first', 'pending', 'changed'] as const).map((stage) => (
          <li key={stage}>
            <h4>{guide.stages[stage].title}</h4>
            <p>{guide.stages[stage].say}</p>
          </li>
        ))}
      </ol>
      <h3>{guide.chooseLegend}</h3>
      <ul>
        {reactions.map((id) => (
          <li key={id}>
            {guide.reactions[id].label}: {guide.reactions[id].result}
          </li>
        ))}
      </ul>
      <section className="first-ai" aria-labelledby="first-ai-title">
        <h3 id="first-ai-title">{t.learnWithAi}</h3>
        <p>{t.aiLead}</p>
        <div className="sheet-row">
          <button type="button" className="btn ghost" onClick={() => ai.open('explain')}>
            {guide.ai.label}
          </button>
        </div>
      </section>
    </article>
  )
}
