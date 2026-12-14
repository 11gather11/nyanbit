import { useEffect, useState, type ReactNode } from 'react'

import { AiSheet, type AiSheetControl } from '../components/AiSheet'
import { Celebration, type Clear } from '../components/Celebration'
import { CatNick } from '../components/Companion'
import { Landmark } from '../components/Landmark'
import { Rich } from '../components/Rich'
import { ui } from '../i18n'
import { unitOf } from '../lesson/activities'
import type { AiContext } from '../lesson/ai'
import { lessonMarkdownPath, lessonPath } from '../lesson/catalog'
import { markCleared } from '../lesson/saved'
import type { Locale } from '../lesson/types'
import type { Cue } from '../settings'
import type { ExperimentGuide } from './catalog'
import { experimentDoc, experimentMarkdown } from './doc'
import type { Block, Status } from './types'

export type LabProps<G extends ExperimentGuide> = {
  readonly guide: G
  readonly cue: (name: Cue) => void
  readonly ai: AiSheetControl
}

const shellText: Readonly<Record<Locale, { readonly done: string; readonly todo: string }>> = {
  ja: { done: '（できた）', todo: '（まだ）' },
  en: { done: ' (done)', todo: ' (not yet)' },
}

// Everything around one experiment's play area: what to do, how it is going, and the text version.
export function Shell({
  guide,
  status,
  ai,
  cue,
  children,
}: {
  readonly guide: ExperimentGuide
  readonly status: Status
  readonly ai: AiSheetControl
  readonly cue: (name: Cue) => void
  readonly children: ReactNode
}) {
  const [clear, setClear] = useState<Clear>()
  const words = shellText[guide.locale]

  // Recorded the moment the learner shows the last check, never on a reload.
  useEffect(() => {
    if (!status.cleared || clear) return
    setClear({ first: markCleared(guide.slug) })
    cue('correct')
  }, [status.cleared, clear, guide.slug, cue])

  const context: AiContext = {
    locale: guide.locale,
    activity: guide.slug,
    title: guide.title,
    path: lessonPath(guide),
    markdownPath: lessonMarkdownPath(guide),
    goal: guide.goal,
    now: `${status.stage.title} / ${status.now}`,
    observed: status.observed,
    known: guide.known,
    unknown: guide.unknown,
    material: (answers) => experimentMarkdown(guide, answers),
  }

  return (
    <>
      <main className="first xp">
        <div className="first-intro">
          <p className="eyebrow xp-eyebrow">
            <Landmark id={unitOf(guide.slug).icon} />
            {guide.title}
          </p>
          <CatNick locale={guide.locale} />
          <div aria-live="polite">
            <h1 className="first-title">{status.stage.title}</h1>
            <p>{status.stage.say}</p>
          </div>
          <p className="xp-intro">{guide.intro}</p>
          <h2 className="xp-checks-title" id="xp-checks">
            {guide.checksTitle}
          </h2>
          <ol className="first-checklist xp-checks" aria-labelledby="xp-checks">
            {status.checks.map((check) => (
              <li key={check.label} className={check.done ? 'done' : undefined}>
                <span>
                  {check.label}
                  <span className="sr-only">{check.done ? words.done : words.todo}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <section className="first-play xp-play" aria-label={guide.title}>
          {children}
          <div className="feedback-slot" aria-live="polite">
            {status.hint !== undefined && !status.cleared && (
              <div className="feedback hint">
                <p>{status.hint}</p>
              </div>
            )}
            {status.cleared && clear && (
              <Celebration activity={guide.slug} locale={guide.locale} clear={clear} />
            )}
          </div>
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

      <Manuscript guide={guide} />
      <AiSheet control={ai} context={context} asks={[...guide.asks, guide.project]} id="xp-ai" />
    </>
  )
}

// The same lesson as text: the page without JS, and what the Markdown carries.
function Manuscript({ guide }: { readonly guide: ExperimentGuide }) {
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
      {experimentDoc(guide).map((section) => (
        <section key={section.title}>
          <h3>{section.title}</h3>
          {section.blocks.map((block, i) => (
            <DocBlock key={i} block={block} />
          ))}
        </section>
      ))}
    </article>
  )
}

function DocBlock({ block }: { readonly block: Block }) {
  switch (block.kind) {
    case 'p':
      return (
        <p>
          <Rich text={block.text} />
        </p>
      )
    case 'list': {
      const items = block.items.map((item) => (
        <li key={item}>
          <Rich text={item} />
        </li>
      ))
      return block.ordered ? <ol>{items}</ol> : <ul>{items}</ul>
    }
    case 'code':
      return (
        <figure className="ms-program">
          <figcaption>{block.label}</figcaption>
          <pre>
            <code>{block.lines.join('\n')}</code>
          </pre>
        </figure>
      )
  }
}

export type Option<T extends string> = { readonly value: T; readonly label: ReactNode }

// A row of choices drawn as chips. Native radios keep arrow keys and screen readers working.
export function Pick<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  className,
}: {
  readonly legend: ReactNode
  readonly name: string
  readonly options: readonly Option<T>[]
  readonly value: T | undefined
  readonly onChange: (value: T) => void
  readonly className?: string
}) {
  return (
    <fieldset className={className ? `xp-pick ${className}` : 'xp-pick'}>
      <legend>{legend}</legend>
      <div className="xp-pick-row">
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
