import { useEffect, useReducer, useRef, useState, type MouseEvent, type RefObject } from 'react'

import { Cat } from '../components/Cat'
import { Link } from '../components/Link'
import { CodeLine, Rich } from '../components/Rich'
import { Button } from '../components/ui/button'
import { ui, type UiText } from '../i18n'
import { lessonMarkdownPath, lessonPath, findLesson } from '../lesson/catalog'
import { aiPrompt } from '../lesson/markdown'
import {
  initialProgress,
  reduceProgress,
  viewProgress,
  actionResult,
  type ProgressAction,
  type ProgressView,
} from '../lesson/progress'
import { lessonRequests, programCode, type Lesson } from '../lesson/types'
import { playCue, useSettings, type Cue, type Settings } from '../settings'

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
  const aiRef = useRef<HTMLDialogElement>(null)
  const settingsRef = useRef<HTMLDialogElement>(null)
  const [askId, setAskId] = useState(lesson.asks[0]?.id ?? '')
  const moved = useRef(false)
  useEffect(() => {
    if (location.hash === '#project')
      document.getElementById('project')?.scrollIntoView({ behavior: 'instant' })
  }, [])

  const cue = (name: Cue) => {
    if (settings.sound) playCue(name)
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
    if (action.type === 'restart') {
      moved.current = true
      setSaid(undefined)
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

  return (
    <div className="lesson-page">
      <a className="skip" href="#manuscript">
        {t.manuscript}
      </a>
      <header className="lesson-bar">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true" />
          Nyanbit
          <span className="brand-sub">{t.lessonLabel(lesson.number)}</span>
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
        <div className="bar-actions">
          {other && (
            <Link className="chip" href={lessonPath(other)} lang={other.locale}>
              {t.otherLanguage.label}
            </Link>
          )}
          <button type="button" className="chip" onClick={() => aiRef.current?.showModal()}>
            {t.learnWithAi}
          </button>
          <button
            type="button"
            className="chip icon"
            aria-label={t.settings}
            onClick={() => settingsRef.current?.showModal()}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <circle cx="16" cy="7" r="2.2" />
              <circle cx="10" cy="17" r="2.2" />
            </svg>
          </button>
        </div>
      </header>

      <main className="player">
        <section className="stage">
          <div className="scene">
            <Cat
              label={step.scene}
              mood={said ? 'happy' : step.mood}
              name={program.catName ?? memory.value}
              toy={memory.toy}
              pulseKey={`${step.program}:${memory.ran}`}
            />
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
                <span className="box-value">
                  {memory.replaced && <s className="box-old">"{memory.replaced}"</s>}
                  <span className="box-new">"{memory.value}"</span>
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
          <ol className="code">
            {programCode(program).map((line, i) => (
              <li
                key={i}
                className={i === memory.current ? 'current' : i < memory.ran ? 'ran' : 'pending'}
              >
                <code>
                  <CodeLine code={line} />
                </code>
                {i === memory.current && <span className="sr-only">（{t.justRan}）</span>}
              </li>
            ))}
          </ol>
        </section>

        <StepCard view={view} t={t} titleRef={titleRef} dispatch={dispatch} />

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
            <Button
              type="button"
              className="btn primary"
              onClick={() => aiRef.current?.showModal()}
            >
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

      <section className="project" id="project" aria-labelledby="project-title">
        <h2 id="project-title">{lesson.project.title}</h2>
        <p>{lesson.project.intro}</p>
        <ol>
          {lesson.project.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <Button
          type="button"
          className="btn ghost"
          onClick={() => {
            setAskId(lesson.project.id)
            aiRef.current?.showModal()
          }}
        >
          {lesson.project.label}
        </Button>
      </section>
      <Manuscript lesson={lesson} t={t} />

      <SettingsDialog
        dialogRef={settingsRef}
        t={t}
        settings={settings}
        update={updateSettings}
        restart={() => dispatch({ type: 'restart' })}
      />
      <AiDialog askId={askId} setAskId={setAskId} dialogRef={aiRef} lesson={lesson} t={t} />
    </div>
  )
}

function StepCard({
  view,
  t,
  titleRef,
  dispatch,
}: {
  readonly view: ProgressView
  readonly t: UiText
  readonly titleRef: RefObject<HTMLHeadingElement | null>
  readonly dispatch: (action: ProgressAction) => void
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

function SettingsDialog({
  dialogRef,
  t,
  settings,
  update,
  restart,
}: {
  readonly dialogRef: RefObject<HTMLDialogElement | null>
  readonly t: UiText
  readonly settings: Settings
  readonly update: (change: Partial<Settings>) => void
  readonly restart: () => void
}) {
  return (
    <dialog
      className="sheet"
      ref={dialogRef}
      aria-labelledby="settings-title"
      onClick={closeOnBackdrop}
    >
      <form method="dialog">
        <h2 id="settings-title">{t.settings}</h2>
        <label className="switch">
          <input
            type="checkbox"
            checked={settings.calm}
            onChange={(e) => update({ calm: e.target.checked })}
          />
          <span>{t.calm}</span>
        </label>
        <label className="switch">
          <input
            type="checkbox"
            checked={settings.sound}
            onChange={(e) => {
              update({ sound: e.target.checked })
              if (e.target.checked) playCue('correct')
            }}
          />
          <span>{t.sound}</span>
        </label>
        <button className="btn ghost wide" value="close" onClick={restart}>
          {t.restart}
        </button>
        <button className="btn primary wide" value="close">
          {t.close}
        </button>
      </form>
    </dialog>
  )
}

function AiDialog({
  askId,
  setAskId,
  dialogRef,
  lesson,
  t,
}: {
  readonly dialogRef: RefObject<HTMLDialogElement | null>
  readonly lesson: Lesson
  readonly askId: string
  readonly setAskId: (id: string) => void
  readonly t: UiText
}) {
  const [status, setStatus] = useState('')
  const textRef = useRef<HTMLTextAreaElement>(null)
  const text = aiPrompt(lesson, askId)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(t.copied)
    } catch {
      textRef.current?.select()
      setStatus(t.copyFailed)
    }
  }

  return (
    <dialog
      className="sheet wide-sheet"
      ref={dialogRef}
      aria-labelledby="ai-title"
      onClick={closeOnBackdrop}
      onClose={() => setStatus('')}
    >
      <form method="dialog">
        <h2 id="ai-title">{t.learnWithAi}</h2>
        <p className="sheet-lead">{t.aiLead}</p>
        <fieldset className="asks">
          <legend>{t.aiAskLegend}</legend>
          {lessonRequests(lesson).map((ask) => (
            <label key={ask.id} className="ask">
              <input
                type="radio"
                name="ask"
                value={ask.id}
                checked={ask.id === askId}
                onChange={() => {
                  setAskId(ask.id)
                  setStatus('')
                }}
              />
              <span>{ask.label}</span>
            </label>
          ))}
        </fieldset>
        <label className="ai-label" htmlFor="ai-text">
          {t.aiTextLabel}
        </label>
        <textarea id="ai-text" ref={textRef} readOnly rows={9} value={text} />
        <p className="copy-status" role="status">
          {status}
        </p>
        <div className="sheet-row">
          <Button type="button" className="btn primary" onClick={copy}>
            {t.copy}
          </Button>
          <a
            className="text-link"
            href={lessonMarkdownPath(lesson)}
            target="_blank"
            rel="noreferrer"
          >
            {t.openMarkdown}
          </a>
          <button className="btn ghost" value="close">
            {t.close}
          </button>
        </div>
      </form>
    </dialog>
  )
}

function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
  if (event.target === event.currentTarget) event.currentTarget.close()
}
