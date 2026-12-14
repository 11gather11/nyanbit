import { useEffect, useReducer, useRef, useState, type ReactNode, type RefObject } from 'react'

import { AiSheet, useAiSheet } from '../components/AiSheet'
import { Cat, CatFace } from '../components/Cat'
import { Celebration, type Clear } from '../components/Celebration'
import { CodeBlock } from '../components/CodeBlock'
import { CatNick } from '../components/Companion'
import { Link } from '../components/Link'
import { CodeLine, Rich } from '../components/Rich'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { Button } from '../components/ui/button'
import { ui, type UiText } from '../i18n'
import { chapterLabel, mapPath } from '../lesson/activities'
import type { AiContext } from '../lesson/ai'
import { lessonMarkdownPath, lessonPath, findLesson } from '../lesson/catalog'
import { plainInline } from '../lesson/inline'
import { lessonMarkdown } from '../lesson/markdown'
import { practiceText } from '../lesson/practice'
import {
  initialProgress,
  reduceProgress,
  savedProgress,
  viewProgress,
  actionResult,
  type ProgressAction,
  type ProgressView,
} from '../lesson/progress'
import { markCleared, readResume, saveResume } from '../lesson/saved'
import { programCode, type Lesson } from '../lesson/types'
import { playCue, useSettings, type Cue } from '../settings'
import { PracticeSection } from './PracticeSection'

export function LessonPage({ lesson }: { readonly lesson: Lesson }) {
  const t = ui[lesson.locale]
  const [progress, dispatchProgress] = useReducer(
    (state: typeof initialProgress, action: ProgressAction) =>
      reduceProgress(lesson, state, action),
    initialProgress,
  )
  const view = viewProgress(lesson, progress)
  const [settings, updateSettings] = useSettings()
  const [said, setSaid] = useState<string>()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const ai = useAiSheet()
  const [clear, setClear] = useState<Clear>()
  // Saving waits until the stored position has been restored, or it would overwrite it.
  const [resumed, setResumed] = useState(false)
  const moved = useRef(false)
  useEffect(() => {
    if (location.hash === '#project' || location.hash === '#practice')
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => {
    dispatchProgress({ type: 'resume', saved: readResume('variables') })
    setResumed(true)
  }, [])

  useEffect(() => {
    if (resumed) saveResume('variables', savedProgress(progress))
  }, [resumed, progress])

  const cue = (name: Cue) => {
    if (settings.sound) playCue(name, settings.sfxVolume)
  }

  const dispatch = (action: ProgressAction) => {
    if (action.type === 'pick') {
      const choice = view.step.choices?.[action.choice]
      if (choice && !view.solved && !view.picked.includes(action.choice))
        cue(choice.correct ? 'correct' : 'hint')
    }
    if ((action.type === 'next' && view.canNext) || (action.type === 'back' && view.canBack)) {
      moved.current = true
      setSaid(undefined)
      cue('step')
    }
    // Reaching the last step clears the lesson; a restored position never does.
    if (action.type === 'next' && view.canNext && view.position + 1 === view.total - 1) {
      setClear({ first: markCleared('variables') })
    }
    if (action.type === 'restart') {
      moved.current = true
      setSaid(undefined)
      setClear(undefined)
    }
    dispatchProgress(action)
  }

  useEffect(() => {
    if (moved.current) titleRef.current?.focus({ preventScroll: false })
  }, [view.position])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLElement &&
        event.target.closest('input, textarea, dialog[open]')
      )
        return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'ArrowRight') dispatch({ type: 'next' })
      else if (event.key === 'ArrowLeft') dispatch({ type: 'back' })
      else if (/^[1-9]$/.test(event.key)) dispatch({ type: 'pick', choice: Number(event.key) - 1 })
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  })

  const other = findLesson(t.otherLanguage.locale, lesson.slug)
  const { step, program, memory } = view
  const context: AiContext = {
    locale: lesson.locale,
    activity: 'variables',
    title: lesson.title,
    path: lessonPath(lesson),
    markdownPath: lessonMarkdownPath(lesson),
    goal: lesson.goal,
    now: [
      `${t.stepOf(view.position + 1, view.total)}「${step.title}」`,
      step.scene,
      ...step.say.map(plainInline),
    ].join(' '),
    observed: view.feedback
      ? `${view.feedback.choice.label} → ${view.feedback.kind === 'correct' ? t.correct : t.tryAgain} ${plainInline(view.feedback.text)}`
      : said && `${program.action.label} → ${said}`,
    known: lesson.known,
    unknown: lesson.unknown,
    material: (answers) => lessonMarkdown(lesson, answers ? undefined : { at: view.position }),
  }

  return (
    <div className="lesson-page">
      <a className="skip" href="#manuscript">
        {t.manuscript}
      </a>
      <header className="lesson-bar">
        <Link className="brand" href="/">
          <CatFace className="brand-mark" />
          Nyanbit
          <span className="brand-sub">{chapterLabel(lesson.locale, 'variables')}</span>
        </Link>
        <ol className="dots" aria-label={t.progress}>
          {lesson.steps.map((s, i) => (
            <li
              key={s.id}
              className={i < view.position ? 'done' : i === view.position ? 'now' : undefined}
              aria-current={i === view.position ? 'step' : undefined}
            >
              <span className="sr-only">{s.title}</span>
            </li>
          ))}
        </ol>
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
          <Link className="chip" href={mapPath(lesson.locale)}>
            {t.mapLink}
          </Link>
          <button type="button" className="chip" onClick={() => ai.open()}>
            {t.learnWithAi}
          </button>
          <Settings
            t={t}
            locale={lesson.locale}
            settings={settings}
            update={updateSettings}
            restart={() => dispatch({ type: 'restart' })}
          />
        </div>
      </header>

      <main className="player">
        <section className="stage">
          <div className="scene pixel-scene">
            <Cat
              label={step.scene}
              mood={said ? 'happy' : step.mood}
              name={program.catName ?? memory.value}
              toy={memory.toy}
              pulseKey={`${step.program}:${memory.ran}`}
            />
            <CatNick locale={lesson.locale} />
            {said && (
              <p className="bubble" key={said}>
                {said}
              </p>
            )}
          </div>

          <div className="memory">
            <p className="memory-title">{t.memoryTitle}</p>
            {memory.ran === 0 ? (
              <p className="memory-empty">{t.empty}</p>
            ) : (
              <div className="box" key={`${step.program}:${memory.ran}`}>
                <span className="box-name">{program.variable}</span>
                <span className={memory.replaced ? 'box-value replaced' : 'box-value'}>
                  {memory.replaced && (
                    <>
                      <span className="box-old">
                        <small>{t.valueWas}</small> <s>"{memory.replaced}"</s>
                      </span>
                      <span className="box-arrow" aria-hidden="true">
                        →
                      </span>
                    </>
                  )}
                  <span className="box-new">
                    {memory.replaced && <small>{t.valueNow}</small>} "{memory.value}"
                  </span>
                </span>
              </div>
            )}
            <button
              type="button"
              className="btn use"
              disabled={memory.value === undefined}
              onClick={() => {
                if (memory.value === undefined) return
                setSaid(actionResult(program, memory.value))
                cue('meow')
              }}
            >
              {program.action.label}
            </button>
            <p className="sr-only" aria-live="polite">
              {said}
            </p>
          </div>
        </section>

        <section className="code-card" aria-label={t.code}>
          <div className="code-head">
            <span>
              {t.code} ・ {program.title}
            </span>
            <span className="code-hint">{t.ranLines(memory.ran, program.lines.length)}</span>
          </div>
          <CodeBlock lines={programCode(program)} statuses={view.lines} lineLabel={t.lineLabel} />
          <ul className="code-legend" aria-hidden="true">
            {(['ran', 'current', 'target'] as const)
              .filter((status) => view.lines.includes(status))
              .map((status) => (
                <li key={status} className={status}>
                  {t.lineLegend[status]}
                </li>
              ))}
          </ul>
        </section>

        <StepCard view={view} t={t} titleRef={titleRef} dispatch={dispatch}>
          {view.isLast && clear && (
            <Celebration activity="variables" locale={lesson.locale} clear={clear} />
          )}
        </StepCard>

        <nav className="nav" aria-label={t.stepOf(view.position + 1, view.total)}>
          <Button
            type="button"
            className="btn ghost"
            disabled={!view.canBack}
            onClick={() => dispatch({ type: 'back' })}
          >
            <span aria-hidden="true">←</span> {t.back}
          </Button>
          <span className="nav-count">{t.stepOf(view.position + 1, view.total)}</span>
          {view.isLast ? (
            <Button type="button" className="btn primary" onClick={() => ai.open('exercise')}>
              {step.next}
            </Button>
          ) : (
            <Button
              type="button"
              className="btn primary"
              disabled={!view.canNext}
              onClick={() => dispatch({ type: 'next' })}
            >
              {view.solved ? step.next : t.chooseOne} <span aria-hidden="true">→</span>
            </Button>
          )}
        </nav>
        {view.isLast && (
          <p className="restart-row">
            {lesson.practice && (
              <a className="btn practice-go" href="#practice">
                {practiceText[lesson.locale].goTo} <span aria-hidden="true">↓</span>
              </a>
            )}
            <button
              type="button"
              className="text-link"
              onClick={() => dispatch({ type: 'restart' })}
            >
              {t.restart}
            </button>
          </p>
        )}
      </main>

      {lesson.practice && <PracticeSection practice={lesson.practice} lesson={lesson} cue={cue} />}
      <section className="project" id="project" aria-labelledby="project-title">
        <h2 id="project-title">{lesson.project.title}</h2>
        <p>{lesson.project.intro}</p>
        <ol>
          {lesson.project.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <Button type="button" className="btn ghost" onClick={() => ai.open(lesson.project.id)}>
          {lesson.project.label}
        </Button>
      </section>
      <Manuscript lesson={lesson} t={t} />

      <AiSheet
        control={ai}
        context={context}
        asks={[...lesson.asks, lesson.project]}
        id="lesson-ai"
      />
    </div>
  )
}

function StepCard({
  view,
  t,
  titleRef,
  dispatch,
  children,
}: {
  readonly view: ProgressView
  readonly t: UiText
  readonly titleRef: RefObject<HTMLHeadingElement | null>
  readonly dispatch: (action: ProgressAction) => void
  readonly children: ReactNode
}) {
  const { step, picked, solved, feedback } = view
  return (
    <section className="card" aria-labelledby="step-title">
      <h1 className="card-title" id="step-title" ref={titleRef} tabIndex={-1}>
        {step.title}
      </h1>
      {step.say.map((paragraph, i) => (
        <p key={i}>
          <Rich text={paragraph} />
        </p>
      ))}
      {step.choices && (
        <div
          className={`choices${step.choices.some((c) => c.code) ? ' lines' : ''}`}
          role="group"
          aria-label={t.chooseOne}
        >
          {step.choices.map((choice, i) => {
            const isPicked = picked.includes(i)
            const state = isPicked ? (choice.correct ? 'right' : 'wrong') : solved ? 'idle' : ''
            return (
              <button
                key={i}
                type="button"
                className={`choice ${state}`}
                aria-pressed={isPicked}
                disabled={solved || isPicked}
                onClick={() => dispatch({ type: 'pick', choice: i })}
              >
                <span className="choice-key" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  {choice.label}
                  {choice.code && (
                    <code className="choice-code">
                      <CodeLine code={choice.code} />
                    </code>
                  )}
                </span>
              </button>
            )
          })}
        </div>
      )}
      <div className="feedback-slot" aria-live="polite">
        {feedback && (
          <div className={`feedback ${feedback.kind}`} key={picked.length}>
            <p>
              <strong>{feedback.kind === 'correct' ? t.correct : t.tryAgain}</strong>
            </p>
            <p>
              <Rich text={feedback.text} />
            </p>
            {feedback.kind === 'correct' && (
              <button
                type="button"
                className="text-link"
                onClick={() => dispatch({ type: 'retry' })}
              >
                {t.retry}
              </button>
            )}
          </div>
        )}
      </div>
      {children}
    </section>
  )
}

function Manuscript({ lesson, t }: { readonly lesson: Lesson; readonly t: UiText }) {
  const md = t.md
  return (
    <article className="manuscript" id="manuscript" aria-labelledby="ms-title">
      <h2 id="ms-title">
        {t.manuscript}：{lesson.title}
      </h2>
      <p className="ms-lead">
        {t.manuscriptLead} <a href={lessonMarkdownPath(lesson)}>{t.openMarkdown}</a>
      </p>
      <dl className="ms-meta">
        <dt>{md.goal}</dt>
        <dd>{lesson.goal}</dd>
        <dt>{md.known}</dt>
        <dd>{lesson.known.join(' / ')}</dd>
        <dt>{md.unknown}</dt>
        <dd>{lesson.unknown.join(' / ')}</dd>
      </dl>
      <h3>{md.code}</h3>
      {Object.entries(lesson.programs).map(([id, program]) => (
        <figure key={id} className="ms-program">
          <figcaption>{program.title}</figcaption>
          <pre>
            <code>{programCode(program).join('\n')}</code>
          </pre>
        </figure>
      ))}
      <h3>{md.steps}</h3>
      <ol className="ms-steps">
        {lesson.steps.map((step) => (
          <li key={step.id}>
            <h4>{step.title}</h4>
            <p className="ms-scene">
              {md.scene}: {step.scene}
            </p>
            {step.say.map((paragraph, i) => (
              <p key={i}>
                <Rich text={paragraph} />
              </p>
            ))}
            {step.choices && (
              <ul className="ms-choices">
                {step.choices.map((choice, i) => (
                  <li key={i}>
                    <details>
                      <summary>
                        {choice.label}
                        {choice.code && <code> {choice.code}</code>}
                      </summary>
                      <p>
                        {choice.correct ? `${md.answer}: ` : `${md.hint}: `}
                        <Rich text={choice.correct ? choice.why : choice.hint} />
                      </p>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </article>
  )
}
