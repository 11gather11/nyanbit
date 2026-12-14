import { useEffect, useReducer, useRef, useState } from 'react'

import { AiSheet, useAiSheet } from '../components/AiSheet'
import { Cat, CatFace } from '../components/Cat'
import { Celebration, type Clear } from '../components/Celebration'
import { CodeEditor } from '../components/CodeEditor'
import { CatNick } from '../components/Companion'
import { Link } from '../components/Link'
import { Rich } from '../components/Rich'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import { mapPath } from '../lesson/activities'
import type { AiContext } from '../lesson/ai'
import { resultText } from '../lesson/playground'
import { codeLanguages, practiceText, syntaxes, type CodeLanguage } from '../lesson/practice'
import { markCleared, useSaved } from '../lesson/saved'
import type { Mood } from '../lesson/types'
import type { Chunk } from '../runtime/protocol'
import { limits } from '../runtime/protocol'
import { browserRunner, type Program, type RunResult } from '../runtime/runner'
import { playCue, useSettings } from '../settings'
import { workshopCss } from './css'
import { findWorkshop, workshopMarkdownPath, workshopPath, type WorkshopGuide } from './guides'
import {
  errorOf,
  hintAt,
  initialWorkshop,
  learnerLines,
  predictOutcome,
  reduceWorkshop,
  viewExercise,
  type ExerciseView,
  type Target,
  type WorkshopAction,
  type WorkshopState,
} from './model'
import { observedText, workshopMarkdown, workshopSections } from './text'
import { runnerText, workshopUi } from './ui'

export function WorkshopPage({ guide }: { readonly guide: WorkshopGuide }) {
  const { lesson, locale, text } = guide
  const t = ui[locale]
  const w = workshopUi[locale]
  const runText = runnerText[locale]
  const [settings, updateSettings] = useSettings()
  const saved = useSaved()
  const [state, dispatch] = useReducer(
    (current: WorkshopState, action: WorkshopAction) =>
      reduceWorkshop(lesson, locale, current, action),
    undefined,
    () => initialWorkshop(lesson, locale),
  )
  const view = viewExercise(lesson, locale, state)
  const [clear, setClear] = useState<Clear>()
  const ai = useAiSheet()
  const other = findWorkshop(t.otherLanguage.locale, guide.slug)
  const syntax = syntaxes[state.language]

  // One runner per page. A result is used only if no newer run, language or page replaced it.
  const [runner] = useState(browserRunner)
  const runId = useRef(0)
  const latest = useRef(state)
  latest.current = state
  useEffect(
    () => () => {
      runId.current += 1
      runner.stop()
    },
    [runner],
  )

  const cue = (name: Parameters<typeof playCue>[0]) => {
    if (settings.sound) playCue(name, settings.sfxVolume)
  }

  const run = (target: Target) => {
    const id = ++runId.current
    const program: Program =
      target === 'predict'
        ? { language: state.language, source: lesson.sample(state.language, locale) }
        : view.program
    const current = () => id === runId.current
    setClear(undefined)
    dispatch({ type: 'start', target })
    void runner
      .run(program, {
        onPhase: (phase) => current() && dispatch({ type: 'phase', phase }),
        onOutput: (chunk) => current() && dispatch({ type: 'output', chunk }),
      })
      .then((result) => {
        if (!current()) return
        dispatch({ type: 'finish', target, run: { program, result } })
        if (target === 'predict') {
          const outcome = predictOutcome(text.choices, state.choice, result)
          cue(outcome.kind === 'right' ? 'correct' : 'meow')
          return
        }
        const judged = lesson.judge(result, {
          language: program.language,
          locale,
          learnerLines: learnerLines(view.draft),
        })
        // Only the code still in the editor counts; an edit made while it ran is not what ran.
        const unchanged =
          latest.current.language === program.language &&
          latest.current.drafts[program.language] === view.draft
        if (result.status === 'ok' && judged.passed.every(Boolean) && unchanged) {
          setClear({ first: markCleared(guide.slug) })
          cue('correct')
        } else {
          cue(result.status === 'ok' ? 'meow' : 'hint')
        }
      })
  }

  const chooseLanguage = (language: CodeLanguage) => {
    runId.current += 1
    runner.stop()
    setClear(undefined)
    dispatch({ type: 'language', language })
  }

  const cleared = clear !== undefined || saved.cleared[guide.slug] !== undefined
  const allPassed = view.judged?.all === true && !view.stale
  const optional = lesson.predict === 'optional'
  const exerciseTitle = optional ? w.taskTitle : w.exerciseTitle
  const stage = state.last || optional ? exerciseTitle : w.predictTitle
  const context: AiContext = {
    locale,
    activity: guide.slug,
    title: guide.title,
    path: workshopPath(guide),
    markdownPath: workshopMarkdownPath(guide),
    goal: text.goal,
    now: w.now(stage, syntax.label),
    observed: observedText(guide, state, view),
    known: text.known,
    unknown: text.unknown,
    code: {
      language: syntax.label,
      fence: syntax.mdFence,
      unit: 'program',
      draft: view.program.source,
      ...(state.last && !view.stale ? { output: resultText(state.last.result) } : {}),
    },
    material: (answers) => workshopMarkdown(guide, answers),
  }

  return (
    <div className="first-page play-page workshop">
      <style>{workshopCss}</style>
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
            <Link className="chip" href={workshopPath(other)} lang={other.locale}>
              {t.otherLanguage.label}
            </Link>
          )}
          <Link className="chip" href={mapPath(locale)}>
            {t.mapLink}
          </Link>
          <button type="button" className="chip" onClick={() => ai.open()}>
            {t.learnWithAi}
          </button>
          <Settings t={t} locale={locale} settings={settings} update={updateSettings} />
        </div>
      </header>

      <main className="first play">
        <div className="first-intro">
          <CatNick locale={guide.locale} />
          <h1 className="first-title">{guide.title}</h1>
          <p>{text.intro}</p>
          {!optional && (
            <ol className="first-checklist">
              {w.steps.map((step, i) => (
                <li
                  key={step}
                  className={
                    (i === 0 ? state.predicted : i === 1 ? cleared : false) ? 'done' : undefined
                  }
                >
                  {step}
                </li>
              ))}
            </ol>
          )}
        </div>

        <section className="play-area" aria-label={guide.title}>
          <fieldset className="lang-pick">
            <legend>{practiceText[locale].languageLegend}</legend>
            {codeLanguages.map((language) => (
              <label key={language}>
                <input
                  type="radio"
                  name="ws-language"
                  value={language}
                  checked={state.language === language}
                  onChange={() => chooseLanguage(language)}
                />
                <span>
                  {syntaxes[language].label}
                  {language === 'js' && <small>（{practiceText[locale].recommended}）</small>}
                </span>
              </label>
            ))}
          </fieldset>

          {optional ? (
            <>
              <section className="ws-stage" aria-labelledby="ws-exercise-title">
                <h2 id="ws-exercise-title">{exerciseTitle}</h2>
                <p className="ws-task">{text.task}</p>
                <div className="play-grid">
                  <form
                    className="play-editor"
                    onSubmit={(event) => {
                      event.preventDefault()
                      if (state.running) runner.stop()
                      else run('exercise')
                    }}
                  >
                    <label className="practice-line-label" htmlFor="ws-code">
                      {runText.editor(syntax.label)}
                    </label>
                    <CodeEditor
                      id="ws-code"
                      value={view.draft}
                      language={state.language}
                      onChange={(draft) => dispatch({ type: 'edit', draft })}
                      errorLine={view.stale ? undefined : errorLine(state, view, 'learner')}
                      describedBy="ws-status ws-call"
                    />
                    <Harness guide={guide} state={state} view={view} />
                    <p className="play-call" id="ws-call">
                      <Rich text={text.calls[state.language]} />
                    </p>
                    <div className="practice-actions">
                      <button
                        type="submit"
                        className={`btn ${state.running === 'exercise' ? 'stop' : 'primary'}`}
                        disabled={state.running === 'predict'}
                      >
                        {state.running === 'exercise' ? runText.stop : runText.run}
                      </button>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => dispatch({ type: 'restore' })}
                      >
                        {runText.restore}
                      </button>
                      <button type="button" className="btn ghost" onClick={() => ai.open()}>
                        {t.ai.open}
                      </button>
                    </div>
                    <div className="practice-status" id="ws-status" aria-live="polite">
                      <ExerciseStatus guide={guide} state={state} view={view} />
                    </div>
                    {clear && allPassed && (
                      <Celebration activity={guide.slug} locale={locale} clear={clear} />
                    )}
                  </form>

                  <div className="play-result">
                    <div className="pixel-scene play-cat">
                      <ScoreCat guide={guide} view={view} />
                    </div>
                    <Checks guide={guide} view={view} />
                    <h3 className="play-output-title" id="ws-output-title">
                      {runText.output}
                    </h3>
                    <Output
                      chunks={
                        state.running === 'exercise'
                          ? state.live
                          : (state.last?.result.output ?? [])
                      }
                      ran={state.running === 'exercise' || state.last !== undefined}
                      labelledBy="ws-output-title"
                      noOutput={runText.noOutput}
                      faded={view.stale}
                    />
                  </div>
                </div>
              </section>

              <details className="ws-example">
                <summary>{w.exampleSummary}</summary>
                <Predict
                  guide={guide}
                  title={optional ? w.exampleTitle : w.predictTitle}
                  state={state}
                  dispatch={dispatch}
                  run={() => run('predict')}
                  stop={() => runner.stop()}
                />
              </details>
            </>
          ) : (
            <>
              <Predict
                guide={guide}
                title={optional ? w.exampleTitle : w.predictTitle}
                state={state}
                dispatch={dispatch}
                run={() => run('predict')}
                stop={() => runner.stop()}
              />

              <section className="ws-stage" aria-labelledby="ws-exercise-title">
                <h2 id="ws-exercise-title">{exerciseTitle}</h2>
                <p className="ws-task">{text.task}</p>
                <div className="play-grid">
                  <form
                    className="play-editor"
                    onSubmit={(event) => {
                      event.preventDefault()
                      if (state.running) runner.stop()
                      else run('exercise')
                    }}
                  >
                    <label className="practice-line-label" htmlFor="ws-code">
                      {runText.editor(syntax.label)}
                    </label>
                    <CodeEditor
                      id="ws-code"
                      value={view.draft}
                      language={state.language}
                      onChange={(draft) => dispatch({ type: 'edit', draft })}
                      errorLine={view.stale ? undefined : errorLine(state, view, 'learner')}
                      describedBy="ws-status ws-call"
                    />
                    <Harness guide={guide} state={state} view={view} />
                    <p className="play-call" id="ws-call">
                      <Rich text={text.calls[state.language]} />
                    </p>
                    <div className="practice-actions">
                      <button
                        type="submit"
                        className={`btn ${state.running === 'exercise' ? 'stop' : 'primary'}`}
                        disabled={state.running === 'predict'}
                      >
                        {state.running === 'exercise' ? runText.stop : runText.run}
                      </button>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => dispatch({ type: 'restore' })}
                      >
                        {runText.restore}
                      </button>
                      <button type="button" className="btn ghost" onClick={() => ai.open()}>
                        {t.ai.open}
                      </button>
                    </div>
                    <div className="practice-status" id="ws-status" aria-live="polite">
                      <ExerciseStatus guide={guide} state={state} view={view} />
                    </div>
                    {clear && allPassed && (
                      <Celebration activity={guide.slug} locale={locale} clear={clear} />
                    )}
                  </form>

                  <div className="play-result">
                    <div className="pixel-scene play-cat">
                      <ScoreCat guide={guide} view={view} />
                    </div>
                    <Checks guide={guide} view={view} />
                    <h3 className="play-output-title" id="ws-output-title">
                      {runText.output}
                    </h3>
                    <Output
                      chunks={
                        state.running === 'exercise'
                          ? state.live
                          : (state.last?.result.output ?? [])
                      }
                      ran={state.running === 'exercise' || state.last !== undefined}
                      labelledBy="ws-output-title"
                      noOutput={runText.noOutput}
                      faded={view.stale}
                    />
                  </div>
                </div>
              </section>
            </>
          )}

          <details className="play-limits">
            <summary>{runText.limits.title}</summary>
            <ul>
              {runText.limits.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
          <p className="play-back">
            <Link className="text-link" href={mapPath(locale)}>
              <span aria-hidden="true">←</span> {runText.back}
            </Link>
          </p>
        </section>
      </main>

      <Manuscript guide={guide} />
      <AiSheet control={ai} context={context} asks={text.asks} id="ws-ai" />
    </div>
  )
}

function Predict({
  guide,
  title,
  state,
  dispatch,
  run,
  stop,
}: {
  readonly guide: WorkshopGuide
  readonly title: string
  readonly state: WorkshopState
  readonly dispatch: (action: WorkshopAction) => void
  readonly run: () => void
  readonly stop: () => void
}) {
  const { lesson, locale, text } = guide
  const w = workshopUi[locale]
  const runText = runnerText[locale]
  const running = state.running === 'predict'
  const done = state.predicted
  const outcome = done && predictOutcome(text.choices, done.choice, done.result)
  const tag = outcome?.kind === 'none' || !outcome ? undefined : outcome.actual.label
  return (
    <section className="ws-stage" aria-labelledby="ws-predict-title">
      <h2 id="ws-predict-title">{title}</h2>
      <div className="play-grid">
        <div className="play-editor">
          <p className="ws-listing-label" id="ws-sample-label">
            {w.sampleLabel(syntaxes[state.language].label)}
          </p>
          <Listing
            code={lesson.sample(state.language, locale)}
            start={1}
            labelledBy="ws-sample-label"
            lineLabel={w.lineNumber}
          />
          <fieldset className="lang-pick ws-choices">
            <legend>
              <Rich text={text.question} />
            </legend>
            {text.choices.map((choice) => (
              <label key={choice.id}>
                <input
                  type="radio"
                  name="ws-choice"
                  value={choice.id}
                  checked={state.choice === choice.id}
                  onChange={() => dispatch({ type: 'choose', choice: choice.id })}
                />
                <span>{choice.label}</span>
              </label>
            ))}
          </fieldset>
          <div className="practice-actions">
            <button
              type="button"
              className={`btn ${running ? 'stop' : 'primary'}`}
              disabled={(!running && state.choice === undefined) || state.running === 'exercise'}
              aria-describedby="ws-predict-status"
              onClick={running ? stop : run}
            >
              {running ? runText.stop : w.runSample}
            </button>
          </div>
          <div className="practice-status" id="ws-predict-status" aria-live="polite">
            {running ? (
              <p className="play-busy">{phaseText(locale, state)}</p>
            ) : !done ? (
              state.choice === undefined && <p>{w.chooseFirst}</p>
            ) : (
              <div className={`feedback ${outcome?.kind === 'right' ? 'correct' : 'hint'}`}>
                <p>
                  <strong>
                    {outcome?.kind === 'right'
                      ? w.right
                      : outcome?.kind === 'wrong'
                        ? w.wrong(outcome.actual.label)
                        : (stopText(locale, done.result) ?? w.none)}
                  </strong>
                </p>
                {outcome?.kind !== 'none' && (
                  <p>
                    <Rich text={text.explain} />
                  </p>
                )}
                {outcome?.kind === 'none' && done.result.status === 'error' && (
                  <p>
                    <code className="play-error">
                      {done.result.diagnostic.name}: {done.result.diagnostic.message}
                    </code>
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="play-result">
          <div className="pixel-scene ws-cat">
            <Cat
              label={w.predictCat(tag)}
              mood={
                !outcome
                  ? 'open'
                  : outcome.kind === 'right'
                    ? 'happy'
                    : outcome.kind === 'wrong'
                      ? 'wow'
                      : 'hmm'
              }
              name={tag && [...tag].length <= 12 ? tag : undefined}
              pulseKey={done ? `${done.choice}${done.result.status}` : ''}
            />
          </div>
          <h3 className="play-output-title" id="ws-sample-output">
            {runText.output}
          </h3>
          <Output
            chunks={running ? state.live : (done?.result.output ?? [])}
            ran={running || done !== undefined}
            labelledBy="ws-sample-output"
            noOutput={runText.noOutput}
            faded={false}
          />
        </div>
      </div>
    </section>
  )
}

function phaseText(locale: WorkshopGuide['locale'], state: WorkshopState): string {
  const phase = runnerText[locale].phase
  if (state.phase === 'running') return phase.running
  return state.language === 'python' ? phase.loadingPython : phase.loading
}

// What a run that never finished says, or undefined for one that did.
function stopText(locale: WorkshopGuide['locale'], result: RunResult): string | undefined {
  const r = runnerText[locale]
  switch (result.status) {
    case 'timeout':
      return r.timeout(limits.runMs / 1000)
    case 'outputLimit':
      return r.outputLimit(limits.outputChars)
    case 'stopped':
    case 'superseded':
      return r.stopped
    case 'unavailable':
      return r.unavailable
    case 'invalid':
      return r.invalid[result.reason](limits.sourceChars)
    case 'ok':
    case 'error':
      return undefined
  }
}

function errorLine(state: WorkshopState, view: ExerciseView, part: 'learner' | 'harness') {
  const error = state.last && errorOf(state.last.result)
  if (!error?.line) return undefined
  const inHarness = error.line > learnerLines(view.draft)
  return inHarness === (part === 'harness') ? error.line : undefined
}

function Harness({
  guide,
  state,
  view,
}: {
  readonly guide: WorkshopGuide
  readonly state: WorkshopState
  readonly view: ExerciseView
}) {
  const harness = guide.lesson.harness(state.language, guide.locale)
  if (!harness) return null
  return (
    <>
      <p className="ws-listing-label" id="ws-harness-label">
        {workshopUi[guide.locale].harnessLabel}
      </p>
      <Listing
        code={harness}
        start={learnerLines(view.draft) + 1}
        labelledBy="ws-harness-label"
        lineLabel={workshopUi[guide.locale].lineNumber}
        errorLine={view.stale ? undefined : errorLine(state, view, 'harness')}
      />
    </>
  )
}

// Read-only code with line numbers that copying leaves out, as in the lesson pages.
function Listing({
  code,
  start,
  labelledBy,
  lineLabel,
  errorLine,
}: {
  readonly code: string
  readonly start: number
  readonly labelledBy: string
  readonly lineLabel: (line: number) => string
  readonly errorLine?: number | undefined
}) {
  return (
    <pre className="code ws-listing" aria-labelledby={labelledBy} tabIndex={0}>
      {code.split('\n').map((line, i) => {
        const n = start + i
        return (
          <span key={i} className={`code-line${n === errorLine ? ' error' : ''}`}>
            <span className="code-gutter" aria-hidden="true" data-line={n} />
            <span className="sr-only">{lineLabel(n)}</span>
            <code>{line}</code>
            {'\n'}
          </span>
        )
      })}
    </pre>
  )
}

function ScoreCat({ guide, view }: { readonly guide: WorkshopGuide; readonly view: ExerciseView }) {
  const w = workshopUi[guide.locale]
  const total = guide.text.checks.length
  const judged = view.judged
  const passed = judged?.passed.filter(Boolean).length ?? 0
  const mood: Mood = !judged ? 'open' : judged.all ? 'happy' : passed > 0 ? 'wow' : 'hmm'
  return (
    <Cat
      label={w.tagLabel(passed, total)}
      mood={mood}
      name={judged ? `${passed}/${total}` : undefined}
      pulseKey={judged ? judged.passed.join() + String(judged.all) : ''}
    />
  )
}

function Checks({ guide, view }: { readonly guide: WorkshopGuide; readonly view: ExerciseView }) {
  const w = workshopUi[guide.locale]
  return (
    <>
      <h3 className="ws-checks-title" id="ws-checks-title">
        {w.checksTitle}
      </h3>
      <ul className="ws-checks" aria-labelledby="ws-checks-title">
        {guide.text.checks.map((label, i) => {
          const passed = view.judged?.passed[i]
          const state = passed === undefined ? 'wait' : passed ? 'pass' : 'fail'
          return (
            <li key={label} className={state}>
              <span>{label}</span>
              <span className="sr-only">（{w.checkState[state]}）</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}

function ExerciseStatus({
  guide,
  state,
  view,
}: {
  readonly guide: WorkshopGuide
  readonly state: WorkshopState
  readonly view: ExerciseView
}) {
  const { locale, text } = guide
  const w = workshopUi[locale]
  const r = runnerText[locale]
  if (state.running === 'exercise') return <p className="play-busy">{phaseText(locale, state)}</p>
  const last = state.last
  const judged = view.judged
  if (!last || !judged) return <p>{r.notRun}</p>
  const staleNote = view.stale && <p className="practice-stale">{r.stale}</p>
  if (judged.all)
    return (
      <>
        <div className="feedback correct">
          <p>
            <strong>{w.allPassed}</strong>
          </p>
          <p>{text.success}</p>
        </div>
        {staleNote}
      </>
    )
  const runs = judged.hint === state.stuck.hint ? state.stuck.runs : 1
  const lessonHint = judged.hint && hintAt(text.hints[judged.hint] ?? [], runs)
  const error = errorOf(last.result)
  const head = error ? r.error(error.line) : stopText(locale, last.result)
  const harnessLine = error?.line && errorLine(state, view, 'harness')
  return (
    <>
      <div className="feedback hint">
        {head && (
          <p>
            <strong>{head}</strong>
          </p>
        )}
        {error && (
          <p>
            <code className="play-error">
              {error.name}
              {error.message ? `: ${error.message}` : ''}
            </code>
          </p>
        )}
        {harnessLine !== undefined && !view.stale && <p>{w.inHarness(harnessLine)}</p>}
        <p>{lessonHint ?? (error ? r.errorHints[error.kind](error.line) : undefined)}</p>
      </div>
      {staleNote}
    </>
  )
}

function Output({
  chunks,
  ran,
  labelledBy,
  noOutput,
  faded,
}: {
  readonly chunks: readonly Chunk[]
  readonly ran: boolean
  readonly labelledBy: string
  readonly noOutput: string
  readonly faded: boolean
}) {
  return (
    <pre
      className={`play-output${faded ? ' faded' : ''}`}
      tabIndex={0}
      aria-labelledby={labelledBy}
    >
      {chunks.length === 0 ? (
        <span className="play-none">{ran ? noOutput : ''}</span>
      ) : (
        chunks.map((chunk, i) => (
          <span key={i} className={chunk.stream === 'stderr' ? 'err' : undefined}>
            {chunk.text}
          </span>
        ))
      )}
    </pre>
  )
}

function Manuscript({ guide }: { readonly guide: WorkshopGuide }) {
  const t = ui[guide.locale]
  const w = workshopUi[guide.locale]
  return (
    <article className="manuscript" id="manuscript" aria-labelledby="ms-title">
      <h2 id="ms-title">
        {t.manuscript}：{guide.title}
      </h2>
      <p className="ms-lead">
        {t.manuscriptLead} <a href={workshopMarkdownPath(guide)}>{t.openMarkdown}</a>
      </p>
      <p>{guide.summary}</p>
      {workshopSections(guide, false).map((section) => (
        <section key={section.title}>
          <h3>{section.title}</h3>
          {section.blocks.map((block, i) => {
            switch (block.kind) {
              case 'p':
                return (
                  <p key={i}>
                    <Rich text={block.text} />
                  </p>
                )
              case 'list': {
                const items = block.items.map((item) => (
                  <li key={item}>
                    <Rich text={item} />
                  </li>
                ))
                return block.ordered ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>
              }
              case 'code':
                return (
                  <figure key={i} className="ms-program">
                    <figcaption>{block.label}</figcaption>
                    <pre>
                      <code>{block.code}</code>
                    </pre>
                  </figure>
                )
            }
          })}
        </section>
      ))}
      <details className="ms-choices">
        <summary>{w.md.answers}</summary>
        <p>
          <Rich text={guide.text.explain} />
        </p>
        <p>{guide.text.success}</p>
      </details>
    </article>
  )
}
