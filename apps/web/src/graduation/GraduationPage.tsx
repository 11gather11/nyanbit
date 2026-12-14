import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { AiSheet, useAiSheet } from '../components/AiSheet'
import { Cat, CatFace } from '../components/Cat'
import { Celebration, type Clear } from '../components/Celebration'
import { Link } from '../components/Link'
import { Settings } from '../components/Settings'
import { ThemeToggle } from '../components/ThemeToggle'
import { ui } from '../i18n'
import { mapPath } from '../lesson/activities'
import type { AiContext } from '../lesson/ai'
import { lessonMarkdownPath, lessonPath } from '../lesson/catalog'
import { markCleared } from '../lesson/saved'
import type { Mood } from '../lesson/types'
import { playCue, useSettings, type Cue } from '../settings'
import { Builder } from './Builder'
import { findGraduation } from './catalog'
import { codeText, gameCode, ruleCondition } from './code'
import { firstDifference, replay, type Change, type Game, type Source } from './engine'
import { exportHtml, readExport } from './exportHtml'
import { phases, type GraduationGuide, type Phase } from './guide'
import { graduationMarkdown, logicLines } from './markdown'
import {
  bounds,
  defaultLogic,
  defaultProject,
  statIds,
  type GameLogic,
  type Outcome,
  type Project,
} from './model'
import { readShelf, saveRevision, useShelf } from './save'
import { graduationCss } from './styles'
import {
  openWorkshop,
  reduceWorkshop,
  testStatus,
  unsaved,
  type TestStatus,
  type Workshop,
  type WorkshopEvent,
} from './workshop'

export function GraduationPage({ guide }: { readonly guide: GraduationGuide }) {
  const t = ui[guide.locale]
  const [settings, updateSettings] = useSettings()
  const [state, setState] = useState<Workshop>(() =>
    openWorkshop(defaultProject(guide.defaultName)),
  )
  const [clear, setClear] = useState<Clear>()
  const [ran, setRan] = useState<string>()
  const ai = useAiSheet()
  const other = findGraduation(t.otherLanguage.locale)
  const status = useMemo(() => testStatus(state.project), [state.project])

  // The newest saved version opens by itself; the prerendered page starts from the sample.
  useEffect(() => {
    const latest = readShelf().revisions[0]
    if (latest)
      setState(openWorkshop(latest.project, { kind: 'revision', revision: latest.revision }))
  }, [])

  const cue = (name: Cue) => {
    if (settings.sound) playCue(name, settings.sfxVolume)
  }

  const send = (event: WorkshopEvent) => {
    const next = reduceWorkshop(state, event)
    setState(next)
    if (event.type !== 'runTests') setRan(undefined)
    if (event.type === 'care' && next !== state) {
      const end = next.game.outcome
      cue(!end ? 'step' : end.end === 'win' ? 'correct' : 'hint')
    }
    // Clearing needs a game the learner built and tests they ran: a finished game or a rerun.
    if (next.checked !== state.checked && !clear && testStatus(next.project).passed) {
      setClear({ first: markCleared('cat-game') })
      cue('correct')
    }
  }

  const code = codeText(gameCode(state.project.game.logic, guide.code))
  const context: AiContext = {
    locale: guide.locale,
    activity: 'cat-game',
    title: guide.title,
    path: lessonPath(guide),
    markdownPath: lessonMarkdownPath(guide),
    goal: guide.goal,
    now: phases
      .filter((phase) => phase !== 'transfer')
      .map((phase) => `${guide.checklist[phase]}: ${phaseDone(phase, state, status) ? '✓' : '-'}`)
      .join(' / '),
    // Words from the page only: never the cat's name or the learner's note.
    observed: state.game.outcome ? outcomeText(guide, state.game.outcome) : undefined,
    known: guide.known,
    unknown: guide.unknown,
    code: { language: 'JavaScript', fence: 'js', unit: 'program', draft: code },
    material: () => graduationMarkdown(guide),
  }

  return (
    <div className="first-page grad-page">
      <style>{graduationCss}</style>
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

      <main className="grad">
        <div className="grad-intro">
          <h1 className="first-title">{guide.title}</h1>
          <p>{guide.intro}</p>
          <ol className="first-checklist grad-checklist">
            {phases.map((phase) => (
              <li key={phase} className={phaseDone(phase, state, status) ? 'done' : undefined}>
                {guide.checklist[phase]}
              </li>
            ))}
          </ol>
        </div>

        <Panel guide={guide} phase="build">
          <Builder guide={guide} project={state.project} nameInput={state.nameInput} send={send} />
        </Panel>

        <Panel guide={guide} phase="play">
          <Play guide={guide} state={state} send={send} />
        </Panel>

        <Panel guide={guide} phase="test">
          <Tests
            guide={guide}
            project={state.project}
            status={status}
            send={send}
            ran={ran}
            ready={status.passed && !clear}
            run={() => {
              send({ type: 'runTests' })
              const changed = status.results.filter((result) => result.changed).length
              setRan(guide.test.ran(status.results.length - changed, changed))
            }}
          >
            {clear && status.passed && (
              <Celebration activity="cat-game" locale={guide.locale} clear={clear} />
            )}
          </Tests>
        </Panel>

        <Panel guide={guide} phase="keep">
          <Keep guide={guide} state={state} send={send} />
        </Panel>

        <Panel guide={guide} phase="transfer">
          <p>{guide.transfer.intro}</p>
          <ol className="grad-steps">
            {guide.transfer.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <button type="button" className="btn ghost" onClick={() => ai.open('next')}>
            {guide.transfer.ask}
          </button>
        </Panel>
      </main>

      <GraduationText guide={guide} />
      <AiSheet control={ai} context={context} asks={guide.asks} id="grad-ai" />
    </div>
  )
}

function phaseDone(phase: Phase, state: Workshop, status: TestStatus): boolean {
  switch (phase) {
    case 'build':
      return status.built
    case 'play':
      return state.project.playtests.length > 0
    case 'test':
      return status.passed
    case 'keep':
      return state.origin.kind === 'revision' && !unsaved(state)
    case 'transfer':
      return false
  }
}

function Panel({
  guide,
  phase,
  children,
}: {
  readonly guide: GraduationGuide
  readonly phase: Phase
  readonly children: ReactNode
}) {
  return (
    <section className="grad-panel" id={`grad-${phase}`} aria-labelledby={`grad-${phase}-title`}>
      <h2 id={`grad-${phase}-title`}>{guide.phases[phase].title}</h2>
      <p className="grad-lead">{guide.phases[phase].lead}</p>
      {children}
    </section>
  )
}

function outcomeText(guide: GraduationGuide, outcome: Outcome | undefined): string {
  if (!outcome) return guide.test.unfinished
  if (outcome.end === 'lost') return guide.play.outcome.lost(guide.code.stat[outcome.stat])
  return guide.play.outcome[outcome.end]
}

function moodOf(logic: GameLogic, game: Game): Mood {
  const end = game.outcome?.end
  if (end) return end === 'win' ? 'happy' : end === 'timeUp' ? 'wow' : 'hmm'
  if (game.turns.at(-1)?.action === logic.favorite) return 'happy'
  return statIds.some((s) => game.stats[s] <= 2) ? 'hmm' : 'open'
}

function sourceText(guide: GraduationGuide, source: Source): string {
  switch (source.kind) {
    case 'care':
      return guide.play.source.care(guide.code.care[source.action])
    case 'favorite':
      return guide.play.source.favorite
    case 'daily':
      return guide.play.source.daily
    case 'rule':
      return guide.play.source.rule(source.index + 1)
  }
}

function changeText(guide: GraduationGuide, change: Change): string {
  const by = change.by > 0 ? `+${change.by}` : String(change.by)
  return guide.play.change(guide.code.stat[change.stat], by, change.to)
}

function Play({
  guide,
  state,
  send,
}: {
  readonly guide: GraduationGuide
  readonly state: Workshop
  readonly send: (event: WorkshopEvent) => void
}) {
  const p = guide.play
  const { game, project } = state
  const logic = project.game.logic
  const last = game.turns.at(-1)
  const { stat, care } = guide.code
  return (
    <div className="grad-play">
      <div className="pixel-scene grad-cat">
        <Cat
          label={p.catLabel(project.game.name)}
          mood={moodOf(logic, game)}
          name={project.game.name}
          toy={last?.action === 'play' ? project.game.toy : undefined}
          pulseKey={String(game.day)}
        />
      </div>
      <div className="grad-hud">
        <p className="grad-goal">
          {p.goal(stat[logic.goal.stat], logic.goal.reach, logic.goal.days)}
        </p>
        <p className="grad-day">{p.day(game.day, logic.goal.days)}</p>
        <ul className="grad-stats">
          {statIds.map((s) => (
            <li key={s} className={game.stats[s] <= 2 ? 'low' : undefined}>
              <span className="sr-only">{p.statValue(stat[s], game.stats[s])}</span>
              <span aria-hidden="true">{stat[s]}</span>
              <span className="grad-bar" aria-hidden="true">
                {Array.from({ length: bounds.stat.max }, (_, i) => (
                  <i key={i} className={i < game.stats[s] ? 'on' : undefined} />
                ))}
              </span>
              <b aria-hidden="true">{game.stats[s]}</b>
            </li>
          ))}
        </ul>
        <div className="grad-care" role="group" aria-label={p.careLegend}>
          {logic.actions.map((action) => (
            <button
              key={action}
              type="button"
              className="btn"
              disabled={game.outcome !== undefined}
              onClick={() => send({ type: 'care', action })}
            >
              {care[action]}
            </button>
          ))}
        </div>
        <div className="grad-status" aria-live="polite">
          {game.outcome && (
            <div className={`feedback ${game.outcome.end === 'win' ? 'correct' : 'hint'}`}>
              <p>
                <strong>{outcomeText(guide, game.outcome)}</strong>
              </p>
              {state.recorded !== undefined && <p>{p.recorded(state.recorded)}</p>}
            </div>
          )}
          {state.restarted && <p className="grad-help warn">{p.restarted}</p>}
        </div>
        {game.outcome && (
          <button type="button" className="btn primary" onClick={() => send({ type: 'again' })}>
            {p.again}
          </button>
        )}
      </div>

      <div className="grad-turn" aria-live="polite">
        {last ? (
          <>
            <h3>{p.turnTitle(last.day, care[last.action])}</h3>
            <ul>
              {last.changes.length === 0 && <li>{p.noChange}</li>}
              {last.changes.map((change, i) => (
                <li key={i}>
                  <span className="grad-source">{sourceText(guide, change.source)}</span>{' '}
                  {changeText(guide, change)}
                </li>
              ))}
            </ul>
            {last.checks.length > 0 && (
              <ul className="grad-checks-run">
                {last.checks.map((check) => {
                  const rule = logic.rules[check.index]
                  return (
                    rule && (
                      <li key={check.index} className={check.passed ? 'yes' : undefined}>
                        {p.checked(
                          check.index + 1,
                          ruleCondition(rule, guide.code),
                          check.seen,
                          check.passed,
                        )}
                      </li>
                    )
                  )
                })}
              </ul>
            )}
          </>
        ) : (
          <p className="grad-help">{p.empty}</p>
        )}
      </div>

      {game.turns.length > 1 && (
        <details className="grad-log">
          <summary>{p.logTitle}</summary>
          <ol>
            {game.turns.map((turn) => (
              <li key={turn.day}>
                {p.turnTitle(turn.day, care[turn.action])}：
                {statIds.map((s) => `${stat[s]} ${turn.after[s]}`).join(' / ')}
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  )
}

function Tests({
  guide,
  project,
  status,
  send,
  ran,
  ready,
  run,
  children,
}: {
  readonly guide: GraduationGuide
  readonly project: Project
  readonly status: TestStatus
  readonly send: (event: WorkshopEvent) => void
  // What the last rerun found, until the learner does something else.
  readonly ran: string | undefined
  // Every check is met but the tests have not been rerun since.
  readonly ready: boolean
  readonly run: () => void
  readonly children: ReactNode
}) {
  const x = guide.test
  const { care } = guide.code
  const checks = [
    [x.checks.built, status.built],
    [x.checks.win, status.win !== undefined],
    [x.checks.fail, status.fail !== undefined],
  ] as const
  return (
    <div className="grad-tests">
      <ul className="first-checklist grad-checklist">
        {checks.map(([label, done]) => (
          <li key={label} className={done ? 'done' : undefined}>
            {label}
          </li>
        ))}
      </ul>
      {children}
      {project.playtests.length === 0 ? (
        <p className="grad-help">{x.empty}</p>
      ) : (
        <div className="grad-scroll">
          <table className="grad-records">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">{x.presses}</th>
                <th scope="col">{x.played}</th>
                <th scope="col">{x.now}</th>
                <td />
              </tr>
            </thead>
            <tbody>
              {project.playtests.map((test, i) => {
                const result = status.results[i]
                return (
                  <tr key={i} className={result?.changed ? 'changed' : undefined}>
                    <th scope="row">{x.record(i + 1)}</th>
                    <td>{test.choices.map((c) => care[c]).join(' → ')}</td>
                    <td>{outcomeText(guide, test.ended)}</td>
                    <td>
                      {outcomeText(guide, result?.now)}
                      {result?.changed && <strong className="grad-flag"> {x.changed}</strong>}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="text-link"
                        onClick={() => send({ type: 'removeTest', index: i })}
                      >
                        {x.remove(i + 1)}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="practice-actions">
        <button
          type="button"
          className={ready ? 'btn primary' : 'btn'}
          disabled={project.playtests.length === 0}
          onClick={run}
        >
          {x.run}
        </button>
        <p className="grad-help" role="status">
          {ran ?? (ready ? x.ready : '')}
        </p>
      </div>
      <Compare guide={guide} project={project} status={status} />
      <h3>{x.reflectTitle}</h3>
      <ul className="grad-steps">
        {x.reflect.map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ul>
    </div>
  )
}

function Compare({
  guide,
  project,
  status,
}: {
  readonly guide: GraduationGuide
  readonly project: Project
  readonly status: TestStatus
}) {
  const x = guide.test
  const { care, stat } = guide.code
  const logic = project.game.logic
  const winTest = status.win === undefined ? undefined : project.playtests[status.win]
  const failTest = status.fail === undefined ? undefined : project.playtests[status.fail]
  if (!winTest || !failTest || status.win === undefined || status.fail === undefined)
    return (
      <>
        <h3>{x.compareTitle}</h3>
        <p className="grad-help">{x.compareNeed}</p>
      </>
    )
  const a = replay(logic, winTest.choices).turns
  const b = replay(logic, failTest.choices).turns
  const diff = firstDifference(
    a.map((turn) => turn.action),
    b.map((turn) => turn.action),
  )
  const days = Math.max(a.length, b.length)
  const cell = (turn: (typeof a)[number] | undefined) =>
    turn ? (
      <>
        <b>{care[turn.action]}</b>
        <br />
        <small>{statIds.map((s) => `${stat[s]} ${turn.after[s]}`).join(' / ')}</small>
      </>
    ) : (
      '—'
    )
  return (
    <>
      <h3>{x.compareTitle}</h3>
      <p className="grad-help">{x.compareLead}</p>
      <p className="grad-hint">
        {diff === undefined
          ? x.sameStart
          : x.firstDiff(
              diff,
              a[diff - 1] ? care[a[diff - 1]!.action] : '—',
              b[diff - 1] ? care[b[diff - 1]!.action] : '—',
            )}
      </p>
      <div className="grad-scroll">
        <table className="grad-compare">
          <thead>
            <tr>
              <th scope="col">{x.dayHead}</th>
              <th scope="col">{x.win(status.win + 1)}</th>
              <th scope="col">{x.fail(status.fail + 1)}</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: days }, (_, i) => (
              <tr key={i} className={diff === i + 1 ? 'diff' : undefined}>
                <th scope="row">{i + 1}</th>
                <td>{cell(a[i])}</td>
                <td>{cell(b[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Keep({
  guide,
  state,
  send,
}: {
  readonly guide: GraduationGuide
  readonly state: Workshop
  readonly send: (event: WorkshopEvent) => void
}) {
  const k = guide.keep
  const shelf = useShelf()
  const [notice, setNotice] = useState<string>()
  const [confirm, setConfirm] = useState<number>()
  const fileRef = useRef<HTMLInputElement>(null)
  const dirty = unsaved(state)
  const noteId = 'grad-note'
  const revision = state.origin.kind === 'revision' ? state.origin.revision : undefined

  const save = () => {
    const result = saveRevision(state.project)
    send({ type: 'saved', revision: result.revision })
    setNotice(result.stored ? k.saved(result.revision) : k.saveFailed)
  }

  const download = async () => {
    const html = await exportHtml(state.project, guide.code, guide.export)
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `nyanbit-cat-game${revision && !dirty ? `-v${revision}` : ''}.html`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
    setNotice(k.downloaded)
  }

  const open = async (file: File) => {
    const project = readExport(await file.text())
    if (fileRef.current) fileRef.current.value = ''
    if (!project) return setNotice(k.importFailed)
    send({ type: 'load', project, origin: { kind: 'file' } })
    setNotice(k.imported)
  }

  return (
    <div className="grad-keep">
      <p className={dirty ? 'grad-help warn' : 'grad-help'}>
        {dirty ? k.unsaved : revision ? k.upToDate(revision) : k.neverSaved}
      </p>
      <div className="practice-actions">
        <button type="button" className="btn primary" onClick={save}>
          {k.save}
        </button>
        <button type="button" className="btn" onClick={() => void download()}>
          {k.download}
        </button>
      </div>
      <p className="grad-help">{k.downloadLead}</p>
      <p className="grad-notice" role="status">
        {notice}
      </p>

      <label className="grad-note" htmlFor={noteId}>
        {k.note}
      </label>
      <textarea
        id={noteId}
        rows={4}
        maxLength={bounds.note}
        value={state.project.note}
        aria-describedby={`${noteId}-help`}
        onChange={(event) => send({ type: 'note', raw: event.target.value })}
      />
      <p className="grad-help" id={`${noteId}-help`}>
        {k.noteHelp(bounds.note)}
      </p>

      {shelf.revisions.length > 0 && (
        <>
          <h3>{k.revisions}</h3>
          <ul className="grad-revisions">
            {shelf.revisions.map((entry) => (
              <li key={entry.revision}>
                <span>
                  {k.revision(
                    entry.revision,
                    new Date(entry.savedAt).toLocaleString(guide.locale, {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    }),
                  )}
                </span>
                {dirty && confirm !== entry.revision ? (
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => setConfirm(entry.revision)}
                  >
                    {k.open(entry.revision)}
                  </button>
                ) : (
                  <button
                    type="button"
                    className={confirm === entry.revision ? 'btn' : 'text-link'}
                    onClick={() => {
                      setConfirm(undefined)
                      send({
                        type: 'load',
                        project: entry.project,
                        origin: { kind: 'revision', revision: entry.revision },
                      })
                      setNotice(k.opened(entry.revision))
                    }}
                  >
                    {confirm === entry.revision
                      ? k.discard(entry.revision)
                      : k.open(entry.revision)}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>{k.import}</h3>
      <p className="grad-help">{k.importLead}</p>
      <input
        ref={fileRef}
        type="file"
        accept=".html,text/html"
        aria-label={k.import}
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void open(file)
        }}
      />
    </div>
  )
}

// The same project page as text: the page without JS, and what the Markdown carries.
function GraduationText({ guide }: { readonly guide: GraduationGuide }) {
  const t = ui[guide.locale]
  return (
    <article className="manuscript" id="manuscript" aria-labelledby="ms-title">
      <h2 id="ms-title">
        {t.manuscript}：{guide.title}
      </h2>
      <p className="ms-lead">
        {t.manuscriptLead} <a href={lessonMarkdownPath(guide)}>{t.openMarkdown}</a>
      </p>
      <p>{guide.summary}</p>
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
        {phases.map((phase) => (
          <li key={phase}>
            <strong>{guide.phases[phase].title}</strong> {guide.phases[phase].lead}
          </li>
        ))}
      </ol>
      <h3>{guide.manuscript.rulesTitle}</h3>
      <ul>
        {logicLines(guide, defaultLogic).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <h3>{guide.manuscript.sampleTitle}</h3>
      <p>{guide.manuscript.sampleLead}</p>
      <pre className="ms-code">
        <code>{codeText(gameCode(defaultLogic, guide.code))}</code>
      </pre>
      <p>{guide.manuscript.safety}</p>
      <h3>{guide.test.reflectTitle}</h3>
      <ul>
        {guide.test.reflect.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h3>{guide.phases.transfer.title}</h3>
      <p>{guide.transfer.intro}</p>
      <ol>
        {guide.transfer.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </article>
  )
}
