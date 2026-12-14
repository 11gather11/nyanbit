import { useReducer, useState } from 'react'

import { AiSheet, useAiSheet } from '../components/AiSheet'
import { Cat } from '../components/Cat'
import { Celebration, type Clear } from '../components/Celebration'
import { CatNick } from '../components/Companion'
import { Link } from '../components/Link'
import { CodeLine, Rich } from '../components/Rich'
import { ui } from '../i18n'
import { activityPath, findActivity } from '../lesson/activities'
import type { AiContext } from '../lesson/ai'
import { lessonMarkdownPath } from '../lesson/catalog'
import { lessonMarkdown } from '../lesson/markdown'
import {
  codeLanguages,
  compareLines,
  initialPractice,
  parseAssignment,
  practiceObserved,
  practiceText,
  reducePractice,
  syntaxes,
  viewPractice,
  type Practice,
  type PracticeAction,
  type PracticeView,
} from '../lesson/practice'
import { markCleared } from '../lesson/saved'
import type { Lesson, Locale, Mood } from '../lesson/types'
import type { Cue } from '../settings'

const moodFor = {
  notRun: 'open',
  error: 'hmm',
  ran: 'happy',
  reached: 'happy',
} as const satisfies Record<string, Mood>

export function PracticeSection({
  practice,
  lesson,
  cue,
}: {
  readonly practice: Practice
  readonly lesson: Lesson
  readonly cue: (name: Cue) => void
}) {
  const { locale } = lesson
  const t = practiceText[locale]
  const [clear, setClear] = useState<Clear>()
  const ai = useAiSheet()
  const [state, dispatch] = useReducer(
    (current: ReturnType<typeof initialPractice>, action: PracticeAction) =>
      reducePractice(practice, current, action),
    practice,
    initialPractice,
  )
  const view = viewPractice(practice, state)
  const { syntax } = view
  const first = syntax.declare(JSON.stringify(practice.first))

  const run = () => {
    const parsed = parseAssignment(view.draft, syntax)
    const reached = parsed.ok && parsed.value === practice.goal
    cue(!parsed.ok ? 'hint' : reached ? 'correct' : 'meow')
    setClear(reached ? { first: markCleared('practice') } : undefined)
    dispatch({ type: 'run' })
  }

  const context: AiContext = {
    locale,
    activity: 'practice',
    title: `${lesson.title} / ${practice.title}`,
    path: activityPath(findActivity('practice'), locale),
    markdownPath: lessonMarkdownPath(lesson),
    goal: practice.task,
    now: `${practice.title}: ${t.lineEdit(2)}`,
    observed: practiceObserved(view, locale),
    known: [...lesson.known, lesson.goal],
    unknown: lesson.unknown,
    code: { language: syntax.label, fence: syntax.mdFence, unit: 'line', draft: view.draft },
    material: (answers) =>
      lessonMarkdown(lesson, answers ? undefined : { at: lesson.steps.length - 1 }),
  }

  return (
    <section className="practice" id="practice" aria-labelledby="practice-title">
      <h2 id="practice-title">{practice.title}</h2>
      <p>{practice.intro}</p>
      <p className="practice-task">
        <strong>{t.task}</strong> {practice.task}
      </p>
      <p className="practice-note">{t.notFree}</p>

      <div className="practice-play">
        <fieldset className="lang-pick">
          <legend>{t.languageLegend}</legend>
          {codeLanguages.map((language) => (
            <label key={language}>
              <input
                type="radio"
                name="practice-language"
                value={language}
                checked={state.language === language}
                onChange={() => dispatch({ type: 'language', language })}
              />
              <span>
                {syntaxes[language].label}
                {language === 'js' && <small>（{t.recommended}）</small>}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="practice-grid">
          <div className="practice-cat pixel-scene">
            <Cat
              label={t.tagLabel(view.value)}
              mood={moodFor[view.outcome]}
              name={view.value}
              pulseKey={state.run?.source ?? ''}
            />
            <CatNick locale={locale} />
          </div>

          <form
            className="practice-editor"
            onSubmit={(event) => {
              event.preventDefault()
              run()
            }}
          >
            <p className="practice-line-label">{t.lineFixed(1)}</p>
            <pre className="code practice-code">
              <span className="code-line waiting">
                <span className="code-gutter" aria-hidden="true" data-line={1} />
                <code>
                  <CodeLine code={first} />
                </code>
              </span>
            </pre>
            <label className="practice-line-label" htmlFor="practice-line">
              {t.lineEdit(2)}
            </label>
            <div className="code-input">
              <span className="code-gutter" aria-hidden="true" data-line={2} />
              <input
                id="practice-line"
                value={view.draft}
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                enterKeyHint="go"
                aria-describedby="practice-status"
                onChange={(event) => dispatch({ type: 'edit', draft: event.target.value })}
              />
            </div>
            <div className="practice-actions">
              <button type="submit" className="btn primary">
                {t.run}
              </button>
              <button
                type="button"
                className="text-link"
                onClick={() => dispatch({ type: 'reset' })}
              >
                {t.reset}
              </button>
              <button type="button" className="btn ghost practice-ai" onClick={() => ai.open()}>
                {ui[locale].ai.open}
              </button>
            </div>
            <div className="practice-status" id="practice-status" aria-live="polite">
              <PracticeStatus view={view} goal={practice.goal} locale={locale} />
            </div>
            {clear && view.outcome === 'reached' && !view.stale && (
              <Celebration activity="practice" locale={locale} clear={clear} />
            )}
          </form>
        </div>
        <p className="practice-lang-note">
          <Rich text={t.notes[state.language]} />
        </p>
      </div>

      <details className="practice-compare">
        <summary>{t.compare}</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t.languageLegend}</th>
                <th scope="col">{ui[locale].md.code}</th>
              </tr>
            </thead>
            <tbody>
              {codeLanguages.map((language) => (
                <tr key={language}>
                  <th scope="row">{syntaxes[language].label}</th>
                  <td>
                    <pre>
                      <code>{compareLines(practice, language).join('\n')}</code>
                    </pre>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <AiSheet control={ai} context={context} asks={[]} id="practice-ai" />
    </section>
  )
}

function PracticeStatus({
  view,
  goal,
  locale,
}: {
  readonly view: PracticeView
  readonly goal: string
  readonly locale: Locale
}) {
  const t = practiceText[locale]
  const stale = view.stale && <p className="practice-stale">{t.stale}</p>
  switch (view.outcome) {
    case 'notRun':
      return <p>{t.notRun}</p>
    case 'error':
      return (
        <>
          <div className="feedback hint">
            <p>
              <strong>{t.refused}</strong>
            </p>
            <p>
              <Rich text={hintFor(view, locale)} />
            </p>
          </div>
          {stale}
        </>
      )
    case 'ran':
      return (
        <>
          <div className="feedback hint">
            <p>{t.ran(view.value ?? '', goal)}</p>
          </div>
          {stale}
        </>
      )
    case 'reached':
      return (
        <>
          <div className="feedback correct">
            <p>
              <strong>{t.reached}</strong>
            </p>
            <p>{t.next}</p>
            <p>
              <Link className="text-link" href={activityPath(findActivity('playground'), locale)}>
                {t.toPlayground} <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
          {stale}
        </>
      )
  }
}

function hintFor(view: PracticeView, locale: Locale): string {
  const parsed = view.parsed
  if (!parsed || parsed.ok) return ''
  return practiceText[locale].hint(parsed.error, view.syntax, parsed.wrote)
}
