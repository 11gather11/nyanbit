import { useEffect, useReducer, useRef, useState } from 'react'

import { markFirstFix } from '../companion/companion'
import { companionText } from '../companion/text'
import { AiSheet, useAiSheet } from '../components/AiSheet'
import { Cat, CatFace } from '../components/Cat'
import { Celebration, type Clear } from '../components/Celebration'
import { CodeEditor } from '../components/CodeEditor'
import { CatNick } from '../components/Companion'
import { homePath, Link } from '../components/Link'
import { Rich } from '../components/Rich'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import { mapPath } from '../lesson/activities'
import type { AiContext } from '../lesson/ai'
import { findPlayground, lessonMarkdownPath, lessonPath } from '../lesson/catalog'
import { playgroundMarkdown } from '../lesson/markdown'
import {
  exampleProgram,
  fixesBug,
  initialPlay,
  judge,
  observedText,
  printed,
  reducePlay,
  resultText,
  viewPlay,
  type PlayAction,
  type PlaygroundGuide,
  type PlayOutcome,
  type PlayRun,
  type PlayState,
  type PlayView,
} from '../lesson/playground'
import { codeLanguages, practiceText, syntaxes } from '../lesson/practice'
import { markCleared, useSaved } from '../lesson/saved'
import type { Mood } from '../lesson/types'
import type { Chunk } from '../runtime/protocol'
import { limits } from '../runtime/protocol'
import { browserRunner, type Program } from '../runtime/runner'
import { playCue, useSettings, type Cue } from '../settings'

export function PlaygroundPage({ guide }: { readonly guide: PlaygroundGuide }) {
  const t = ui[guide.locale]
  const p = practiceText[guide.locale]
  const [settings, updateSettings] = useSettings()
  const saved = useSaved()
  const [state, dispatch] = useReducer(
    (current: PlayState, action: PlayAction) => reducePlay(guide.names, current, action),
    guide.names,
    initialPlay,
  )
  const view = viewPlay(guide.names, state)
  const syntax = syntaxes[state.language]
  const [clear, setClear] = useState<Clear>()
  // Set only on the run that first earned the bug-fix achievement on this visit.
  const [fixed, setFixed] = useState(false)
  const ai = useAiSheet()
  const other = findPlayground(t.otherLanguage.locale)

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

  const cue = (name: Cue) => {
    if (settings.sound) playCue(name, settings.sfxVolume)
  }

  const run = () => {
    const id = ++runId.current
    const program: Program = { language: state.language, source: view.draft }
    const current = () => id === runId.current
    setClear(undefined)
    setFixed(false)
    dispatch({ type: 'start' })
    void runner
      .run(program, {
        onPhase: (phase) => current() && dispatch({ type: 'phase', phase }),
        onOutput: (chunk) => current() && dispatch({ type: 'output', chunk }),
      })
      .then((result) => {
        if (!current()) return
        const run = { program, result }
        if (!saved.cleared.debugging && fixesBug(latest.current, run) && markFirstFix())
          setFixed(true)
        dispatch({ type: 'finish', run })
        const outcome = judge(result, guide.names)
        // Only the code still in the editor counts; an edit made while it ran is not what ran.
        const unchanged =
          latest.current.language === program.language &&
          latest.current.drafts[program.language] === program.source
        if (outcome.kind === 'match' && unchanged) {
          setClear({ first: markCleared('playground') })
          cue('correct')
        } else {
          cue(result.status === 'ok' ? 'meow' : 'hint')
        }
      })
  }

  const stop = () => runner.stop()

  const chooseLanguage = (language: Program['language']) => {
    runId.current += 1
    runner.stop()
    setClear(undefined)
    dispatch({ type: 'language', language })
  }

  const cleared = clear !== undefined || saved.cleared.playground !== undefined
  const last = state.last
  const context: AiContext = {
    locale: guide.locale,
    activity: 'playground',
    title: guide.title,
    path: lessonPath(guide),
    markdownPath: lessonMarkdownPath(guide),
    goal: guide.goal,
    now: guide.editor(syntax.label),
    observed: observedText(guide, view),
    known: guide.known,
    unknown: guide.unknown,
    code: {
      language: syntax.label,
      fence: syntax.mdFence,
      unit: 'program',
      draft: view.draft,
      ...(last && !view.stale ? { output: resultText(last.result) } : {}),
    },
    material: (answers) => playgroundMarkdown(guide, answers),
  }

  return (
    <div className="first-page play-page">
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

      <main className="first play">
        <div className="first-intro">
          <h1 className="first-title">{guide.title}</h1>
          <p>{guide.intro}</p>
          <ol className="play-steps">
            {guide.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        <section className="play-area" aria-label={guide.title}>
          <fieldset className="lang-pick">
            <legend>{p.languageLegend}</legend>
            {codeLanguages.map((language) => (
              <label key={language}>
                <input
                  type="radio"
                  name="play-language"
                  value={language}
                  checked={state.language === language}
                  onChange={() => chooseLanguage(language)}
                />
                <span>
                  {syntaxes[language].label}
                  {language === 'js' && <small>（{p.recommended}）</small>}
                </span>
              </label>
            ))}
          </fieldset>

          <div className="play-grid">
            <form
              className="play-editor"
              onSubmit={(event) => {
                event.preventDefault()
                if (view.busy) stop()
                else run()
              }}
            >
              <label className="practice-line-label" htmlFor="play-code">
                {guide.editor(syntax.label)}
              </label>
              <CodeEditor
                id="play-code"
                value={view.draft}
                language={state.language}
                onChange={(draft) => dispatch({ type: 'edit', draft })}
                errorLine={
                  !view.stale && view.outcome?.kind === 'error' ? view.outcome.line : undefined
                }
                describedBy="play-status play-call"
              />
              <p className="play-call" id="play-call">
                <Rich text={guide.calls[state.language]} />
              </p>
              <div className="practice-actions">
                <button type="submit" className={`btn ${view.busy ? 'stop' : 'primary'}`}>
                  {view.busy ? guide.stop : guide.run}
                </button>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => dispatch({ type: 'restore' })}
                >
                  {guide.restore}
                </button>
                <button type="button" className="btn ghost" onClick={() => ai.open()}>
                  {t.ai.open}
                </button>
              </div>
              <div className="practice-status" id="play-status" aria-live="polite">
                <PlayStatus guide={guide} state={state} view={view} cleared={cleared} />
              </div>
              {fixed && (
                <div className="clear first fix-earned" role="status">
                  <p className="clear-badge">{companionText[guide.locale].fixed}</p>
                  <p>{companionText[guide.locale].fixedLead}</p>
                </div>
              )}
              {clear && view.outcome?.kind === 'match' && !view.stale && (
                <Celebration activity="playground" locale={guide.locale} clear={clear} />
              )}
            </form>

            <div className="play-result">
              <div className="pixel-scene play-cat">
                <Cat
                  label={guide.tagLabel(lastName(last))}
                  mood={moodFor(view.outcome)}
                  name={lastName(last)}
                  pulseKey={String(state.last?.result.status ?? '') + (last?.program.source ?? '')}
                />
                <CatNick locale={guide.locale} />
              </div>
              <h2 className="play-output-title" id="play-output-title">
                {guide.output}
              </h2>
              <Output
                guide={guide}
                chunks={view.busy ? state.live : (last?.result.output ?? [])}
                ran={view.busy || last !== undefined}
                labelledBy="play-output-title"
                faded={view.stale}
              />
              {view.earlier && (
                <details className="play-earlier">
                  <summary>{guide.earlier}</summary>
                  <Output guide={guide} chunks={view.earlier.result.output} ran faded={false} />
                </details>
              )}
            </div>
          </div>

          <details className="play-limits">
            <summary>{guide.limits.title}</summary>
            <ul>
              {guide.limits.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
          <p className="play-back">
            <Link className="text-link" href={mapPath(guide.locale)}>
              <span aria-hidden="true">←</span> {guide.back}
            </Link>
          </p>
        </section>
      </main>

      <PlaygroundText guide={guide} />
      <AiSheet control={ai} context={context} asks={guide.asks} />
    </div>
  )
}

// The tag shows the last name the program printed, as long as it fits.
function lastName(last: PlayRun | undefined): string | undefined {
  if (last?.result.status !== 'ok') return undefined
  const line = printed(last.result.output).trimEnd().split('\n').at(-1)?.trim()
  return line && [...line].length <= 12 ? line : undefined
}

function moodFor(outcome: PlayOutcome | undefined): Mood {
  switch (outcome?.kind) {
    case undefined:
      return 'open'
    case 'match':
      return 'happy'
    case 'empty':
    case 'firstChanged':
    case 'different':
      return 'wow'
    default:
      return 'hmm'
  }
}

function Output({
  guide,
  chunks,
  ran,
  labelledBy,
  faded,
}: {
  readonly guide: PlaygroundGuide
  readonly chunks: readonly Chunk[]
  readonly ran: boolean
  readonly labelledBy?: string
  readonly faded: boolean
}) {
  return (
    <pre
      className={`play-output${faded ? ' faded' : ''}`}
      tabIndex={0}
      {...(labelledBy ? { 'aria-labelledby': labelledBy } : { 'aria-label': guide.outputLabel })}
    >
      {chunks.length === 0 ? (
        <span className="play-none">{ran ? guide.noOutput : ''}</span>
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

function PlayStatus({
  guide,
  state,
  view,
  cleared,
}: {
  readonly guide: PlaygroundGuide
  readonly state: PlayState
  readonly view: PlayView
  readonly cleared: boolean
}) {
  if (state.phase === 'loading')
    return (
      <p className="play-busy">
        {state.language === 'python' ? guide.phase.loadingPython : guide.phase.loading}
      </p>
    )
  if (state.phase === 'running') return <p className="play-busy">{guide.phase.running}</p>
  const { outcome, stale } = view
  if (!outcome) return <p>{guide.notRun}</p>
  const staleNote = stale && <p className="practice-stale">{guide.stale}</p>
  const box = (tone: 'correct' | 'hint', lines: readonly string[]) => (
    <>
      <div className={`feedback ${tone}`}>
        {lines.map((line, i) => (
          <p key={i}>{i === 0 ? <strong>{line}</strong> : line}</p>
        ))}
      </div>
      {staleNote}
    </>
  )
  switch (outcome.kind) {
    case 'match':
      return box('correct', [guide.ok.match, guide.success])
    case 'empty':
    case 'firstChanged':
    case 'different':
      return cleared
        ? box('correct', [guide.free])
        : box('hint', [guide.ok[outcome.kind], guide.hints[outcome.kind]])
    case 'error': {
      const last = state.last?.result
      const diagnostic = last?.status === 'error' ? last.diagnostic : undefined
      return (
        <>
          <div className="feedback hint">
            <p>
              <strong>{guide.error(outcome.line)}</strong>
            </p>
            {diagnostic && (
              <p>
                <code className="play-error">
                  {diagnostic.name}
                  {diagnostic.message ? `: ${diagnostic.message}` : ''}
                </code>
              </p>
            )}
            <p>{guide.errorHints[outcome.error](outcome.line)}</p>
          </div>
          {staleNote}
        </>
      )
    }
    case 'timeout':
      return box('hint', [guide.timeout(limits.runMs / 1000)])
    case 'outputLimit':
      return box('hint', [guide.outputLimit(limits.outputChars)])
    case 'stopped':
      return box('hint', [guide.stopped])
    case 'unavailable':
      return box('hint', [guide.unavailable])
    case 'invalid':
      return box('hint', [guide.invalid[outcome.reason](limits.sourceChars)])
  }
}

// The same lesson as text: the page without JS, and what the Markdown carries.
function PlaygroundText({ guide }: { readonly guide: PlaygroundGuide }) {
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
        <dt>{t.md.known}</dt>
        <dd>{guide.known.join(' / ')}</dd>
        <dt>{t.md.unknown}</dt>
        <dd>{guide.unknown.join(' / ')}</dd>
      </dl>
      <h3>{t.md.steps}</h3>
      <p>{guide.intro}</p>
      <ol>
        {guide.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <h3>{guide.sample}</h3>
      {codeLanguages.map((language) => (
        <section key={language}>
          <h4>{syntaxes[language].label}</h4>
          <pre className="ms-code">
            <code>{exampleProgram(language, guide.names)}</code>
          </pre>
          <p>
            <Rich text={guide.calls[language]} />
          </p>
        </section>
      ))}
      <h3>{guide.limits.title}</h3>
      <ul>
        {guide.limits.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  )
}
